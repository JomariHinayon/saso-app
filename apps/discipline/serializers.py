from rest_framework import serializers
from .models import DisciplinaryCase
from apps.students.serializers import StudentSerializer


class DisciplinaryCaseSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_id_display = serializers.CharField(source='student.student_id', read_only=True)
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = DisciplinaryCase
        fields = '__all__'
