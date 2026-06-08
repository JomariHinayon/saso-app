from django.utils import timezone
from rest_framework import serializers
from .models import Activity, ActivityParticipation


class ActivitySerializer(serializers.ModelSerializer):
    participation_count = serializers.IntegerField(read_only=True)
    present_count = serializers.IntegerField(read_only=True)
    attendance_rate = serializers.SerializerMethodField()
    participations = serializers.SerializerMethodField()

    class Meta:
        model = Activity
        fields = [
            'id',
            'title',
            'description',
            'event_date',
            'end_date',
            'location',
            'organizer',
            'created_at',
            'participation_count',
            'present_count',
            'attendance_rate',
            'participations',
        ]

    def get_participations(self, obj):
        return ActivityParticipationSerializer(obj.participations.select_related('student').all(), many=True).data

    def get_attendance_rate(self, obj):
        total = getattr(obj, 'participation_count', 0) or 0
        present = getattr(obj, 'present_count', 0) or 0
        return round((present / total) * 100, 1) if total else 0


class ActivityParticipationSerializer(serializers.ModelSerializer):
    student_detail = serializers.SerializerMethodField(read_only=True)
    activity_title = serializers.CharField(source='activity.title', read_only=True)

    class Meta:
        model = ActivityParticipation
        fields = [
            'id',
            'student',
            'student_detail',
            'activity',
            'activity_title',
            'role',
            'attendance_status',
            'attendance_note',
            'attendance_marked_at',
            'joined_at',
        ]
        read_only_fields = ['attendance_marked_at', 'joined_at']

    def get_student_detail(self, obj):
        return {
            'id': obj.student_id,
            'student_id': obj.student.student_id,
            'first_name': obj.student.first_name,
            'last_name': obj.student.last_name,
            'course': obj.student.course,
            'year_level': obj.student.year_level,
            'email': obj.student.email,
        }

    def update(self, instance, validated_data):
        status = validated_data.get('attendance_status', instance.attendance_status)
        if status == ActivityParticipation.ATTENDANCE_PRESENT:
            validated_data['attendance_marked_at'] = timezone.now()
        elif status in {
            ActivityParticipation.ATTENDANCE_ABSENT,
            ActivityParticipation.ATTENDANCE_EXCUSED,
            ActivityParticipation.ATTENDANCE_INVITED,
        }:
            validated_data['attendance_marked_at'] = None
        return super().update(instance, validated_data)
