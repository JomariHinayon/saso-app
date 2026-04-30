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
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='activity_participations')
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='participations')
    role = models.CharField(max_length=100, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'activity')

    def __str__(self):
        return f"{self.student} - {self.activity}"
