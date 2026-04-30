from rest_framework import viewsets, filters
from .models import Activity, ActivityParticipation
from .serializers import ActivitySerializer, ActivityParticipationSerializer


class ActivityViewSet(viewsets.ModelViewSet):
    queryset = Activity.objects.all()
    serializer_class = ActivitySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'organizer', 'location']
    ordering_fields = ['event_date', 'created_at']


class ActivityParticipationViewSet(viewsets.ModelViewSet):
    queryset = ActivityParticipation.objects.select_related('student', 'activity').all()
    serializer_class = ActivityParticipationSerializer
