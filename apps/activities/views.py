from django.db.models import Count, Q
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Activity, ActivityParticipation
from apps.students.models import Student
from .serializers import ActivitySerializer, ActivityParticipationSerializer


class ActivityViewSet(viewsets.ModelViewSet):
    queryset = Activity.objects.all().prefetch_related('participations__student')
    serializer_class = ActivitySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'organizer', 'location']
    ordering_fields = ['event_date', 'created_at']

    def get_queryset(self):
        return super().get_queryset().annotate(
            participation_count=Count('participations', distinct=True),
            present_count=Count('participations', filter=Q(participations__attendance_status='present'), distinct=True),
        )


class ActivityParticipationViewSet(viewsets.ModelViewSet):
    queryset = ActivityParticipation.objects.select_related('student', 'activity').all()
    serializer_class = ActivityParticipationSerializer

    @action(detail=False, methods=['post'], url_path='bulk-add')
    def bulk_add(self, request):
        activity_id = request.data.get('activity')
        if not activity_id:
            return Response({'detail': 'Activity is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            activity = Activity.objects.get(pk=activity_id)
        except Activity.DoesNotExist:
            return Response({'detail': 'Activity not found.'}, status=status.HTTP_404_NOT_FOUND)

        student_ids = request.data.get('student_ids') or []
        if isinstance(student_ids, str):
            student_ids = [student_ids]

        students = Student.objects.all()
        if student_ids:
            students = students.filter(id__in=student_ids)

        course = str(request.data.get('course') or '').strip()
        year_level = str(request.data.get('year_level') or '').strip()
        if course:
            students = students.filter(course__iexact=course)
        if year_level:
            try:
                students = students.filter(year_level=int(year_level))
            except ValueError:
                return Response({'detail': 'Year level must be a number.'}, status=status.HTTP_400_BAD_REQUEST)

        students = list(students)
        if not students:
            return Response(
                {'detail': 'No students matched the selected filters.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        created_count = 0
        skipped_count = 0
        for student in students:
            participation, created = ActivityParticipation.objects.get_or_create(
                student=student,
                activity=activity,
                defaults={
                    'attendance_status': ActivityParticipation.ATTENDANCE_INVITED,
                    'role': '',
                    'attendance_note': '',
                },
            )
            if created:
                created_count += 1
            else:
                skipped_count += 1

        return Response(
            {
                'created': created_count,
                'skipped': skipped_count,
                'total_matched': len(students),
            },
            status=status.HTTP_200_OK,
        )
