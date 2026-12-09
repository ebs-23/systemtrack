from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MaintenanceRecordViewSet

router = DefaultRouter()
router.register('', MaintenanceRecordViewSet, basename='maintenance')

urlpatterns = [
    path('', include(router.urls)),
]
