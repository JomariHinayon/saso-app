from django.http import FileResponse
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from apps.students.models import Student
from apps.discipline.models import DisciplinaryCase
from apps.activities.models import Activity
from apps.dashboard.views import DashboardStatsView
from .pdf import (
    generate_students_pdf, generate_discipline_pdf,
    generate_activities_pdf, generate_performance_pdf,
)


class StudentReportView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        status_filter = request.query_params.get('status')
        qs = Student.objects.all()
        if status_filter:
            qs = qs.filter(status=status_filter)
        qs = qs.order_by('last_name', 'first_name')
        buffer = generate_students_pdf(list(qs))
        label = f'student-records-{status_filter or "all"}.pdf'
        return FileResponse(buffer, as_attachment=True, filename=label, content_type='application/pdf')


class DisciplineReportView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        severity = request.query_params.get('severity')
        status   = request.query_params.get('status')
        qs = DisciplinaryCase.objects.select_related('student').all()
        filters = []
        if severity:
            qs = qs.filter(severity=severity)
            filters.append(f'Severity: {severity.capitalize()}')
        if status:
            qs = qs.filter(status=status)
            filters.append(f'Status: {status.replace("_", " ").title()}')
        qs = qs.order_by('-incident_date')
        buffer = generate_discipline_pdf(list(qs), '  |  '.join(filters) if filters else None)
        return FileResponse(buffer, as_attachment=True, filename='disciplinary-cases.pdf', content_type='application/pdf')


class ActivitiesReportView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Activity.objects.prefetch_related('participations__student').order_by('event_date')
        buffer = generate_activities_pdf(list(qs))
        return FileResponse(buffer, as_attachment=True, filename='activity-participation.pdf', content_type='application/pdf')


class PerformanceReportView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        fake_request = request
        view = DashboardStatsView()
        view.request = fake_request
        response = view.get(fake_request)
        buffer = generate_performance_pdf(response.data)
        return FileResponse(buffer, as_attachment=True, filename='office-performance.pdf', content_type='application/pdf')
