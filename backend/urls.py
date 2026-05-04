from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import FileResponse
from pathlib import Path


def react_index(request):
    index = Path(__file__).resolve().parent.parent / 'frontend' / 'dist' / 'index.html'
    return FileResponse(open(index, 'rb'), content_type='text/html; charset=utf-8')


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.urls")),
    # Catch-all: serve React SPA for any non-API route
    re_path(r'^(?!api/|admin/|static/|assets/).*$', react_index),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
