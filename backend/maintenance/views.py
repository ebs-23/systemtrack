from rest_framework import viewsets

from accounts.permissions import IsStaffAdministrator

from .models import MaintenanceRecord
from .serializers import MaintenanceRecordSerializer


class MaintenanceRecordViewSet(viewsets.ModelViewSet):
    """CRUD API endpoints for computer maintenance and warranty records."""

    serializer_class = MaintenanceRecordSerializer
    permission_classes = [IsStaffAdministrator]
    search_fields = [
        'system__system_id',
        'system__computer_name',
        'system__asset_number',
        'maintenance_type',
        'performed_by',
        'notes',
    ]
    filterset_fields = ['status', 'system', 'maintenance_type']
    ordering_fields = ['maintenance_date', 'cost', 'created_at', 'status']
    ordering = ['-maintenance_date', '-id']

    def get_queryset(self):
        return MaintenanceRecord.objects.select_related('system').all()
