from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DisciplinaryCase
from .serializers import DisciplinaryCaseSerializer


class DisciplinaryCaseViewSet(viewsets.ModelViewSet):
    queryset = DisciplinaryCase.objects.select_related('student').all()
    serializer_class = DisciplinaryCaseSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['case_number', 'student__first_name', 'student__last_name', 'violation']
    ordering_fields = ['incident_date', 'severity', 'status', 'created_at']

    def get_queryset(self):
        qs = super().get_queryset()
        severity = self.request.query_params.get('severity')
        status = self.request.query_params.get('status')
        if severity:
            qs = qs.filter(severity=severity)
        if status:
            qs = qs.filter(status=status)
        return qs
