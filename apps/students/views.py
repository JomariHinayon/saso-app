from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Student, ClearanceRequirement, CounselingRecord
from .serializers import StudentSerializer, StudentDetailSerializer, ClearanceRequirementSerializer


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student_id', 'first_name', 'last_name', 'course']
    ordering_fields = ['last_name', 'student_id', 'year_level', 'created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return StudentDetailSerializer
        return StudentSerializer

    @action(detail=False, methods=['get'])
    def pending(self, request):
        pending = self.get_queryset().filter(status='pending')
        serializer = self.get_serializer(pending, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def completed(self, request):
        completed = self.get_queryset().filter(status='completed')
        serializer = self.get_serializer(completed, many=True)
        return Response(serializer.data)


class ClearanceRequirementViewSet(viewsets.ModelViewSet):
    queryset = ClearanceRequirement.objects.all()
    serializer_class = ClearanceRequirementSerializer
