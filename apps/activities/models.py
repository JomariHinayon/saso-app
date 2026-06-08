from django.db import models
from apps.students.models import Student


class Activity(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    event_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    location = models.CharField(max_length=200, blank=True)
    organizer = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['event_date']

    def __str__(self):
        return self.title


class ActivityParticipation(models.Model):
    ATTENDANCE_INVITED = 'invited'
    ATTENDANCE_PRESENT = 'present'
    ATTENDANCE_ABSENT = 'absent'
    ATTENDANCE_EXCUSED = 'excused'

    ATTENDANCE_CHOICES = [
        (ATTENDANCE_INVITED, 'Invited'),
        (ATTENDANCE_PRESENT, 'Present'),
        (ATTENDANCE_ABSENT, 'Absent'),
        (ATTENDANCE_EXCUSED, 'Excused'),
    ]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='activity_participations')
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='participations')
    role = models.CharField(max_length=100, blank=True)
    attendance_status = models.CharField(max_length=20, choices=ATTENDANCE_CHOICES, default=ATTENDANCE_INVITED)
    attendance_note = models.CharField(max_length=255, blank=True)
    attendance_marked_at = models.DateTimeField(null=True, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'activity')

    def __str__(self):
        return f"{self.student} - {self.activity}"
