from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_ADMIN = 'admin'
    ROLE_DIRECTOR = 'director'
    ROLE_ASSISTANT = 'assistant'

    ROLE_CHOICES = [
        (ROLE_ADMIN, 'SASO System Administrator'),
        (ROLE_DIRECTOR, 'Director'),
        (ROLE_ASSISTANT, 'Office Assistant'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_ASSISTANT)

    def __str__(self):
        return f"{self.get_full_name()} ({self.get_role_display()})"
