from django.db import models
from apps.students.models import Student


class DisciplinaryCase(models.Model):
    SEVERITY_MINOR = 'minor'
    SEVERITY_MODERATE = 'moderate'
    SEVERITY_MAJOR = 'major'

    SEVERITY_CHOICES = [
        (SEVERITY_MINOR, 'Minor'),
        (SEVERITY_MODERATE, 'Moderate'),
        (SEVERITY_MAJOR, 'Major'),
    ]

    STATUS_PENDING = 'pending'
    STATUS_UNDER_REVIEW = 'under_review'
    STATUS_RESOLVED = 'resolved'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_UNDER_REVIEW, 'Under Review'),
        (STATUS_RESOLVED, 'Resolved'),
    ]

    case_number = models.CharField(max_length=30, unique=True, blank=True)
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='disciplinary_cases')
    incident_date = models.DateField()
    violation = models.CharField(max_length=200)
    description = models.TextField()
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    sanction = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-incident_date']

    def save(self, *args, **kwargs):
        if not self.case_number:
            last = DisciplinaryCase.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.case_number = f"CASE-{next_id:04d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.case_number} - {self.student}"
