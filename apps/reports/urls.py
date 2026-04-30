from django.urls import path
from .views import StudentReportView, DisciplineReportView, ActivitiesReportView, PerformanceReportView

urlpatterns = [
    path('students/', StudentReportView.as_view(), name='report-students'),
    path('discipline/', DisciplineReportView.as_view(), name='report-discipline'),
    path('activities/', ActivitiesReportView.as_view(), name='report-activities'),
    path('performance/', PerformanceReportView.as_view(), name='report-performance'),
]
