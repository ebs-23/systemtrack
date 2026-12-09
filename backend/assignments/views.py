from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsStaffAdministrator
from systems.models import System

from .models import Assignment
from .serializers import AssignmentSerializer


class AssignmentViewSet(viewsets.ModelViewSet):
    """CRUD and return-asset workflow for system assignments."""

    serializer_class = AssignmentSerializer
    permission_classes = [IsStaffAdministrator]
    search_fields = [
        'system__system_id',
        'system__computer_name',
        'system__asset_number',
        'employee__name',
        'employee__employee_id',
        'employee__department',
        'office_location',
    ]
    filterset_fields = ['is_active', 'system', 'employee', 'employee__department']
    ordering_fields = ['assigned_date', 'returned_date', 'created_at', 'is_active']
    ordering = ['-is_active', '-assigned_date', '-id']

    def get_queryset(self):
        return Assignment.objects.select_related('system', 'employee').all()

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def return_asset(self, request, pk=None):
        """Mark an active assignment as returned and free the computer asset."""
        assignment = self.get_object()
        assignment.is_active = False
        assignment.returned_date = timezone.localdate()
        assignment.save(update_fields=['is_active', 'returned_date', 'updated_at'])

        system = assignment.system
        if system.status == System.STATUS_ASSIGNED:
            system.status = System.STATUS_AVAILABLE
            system.save(update_fields=['status', 'updated_at'])

        serializer = self.get_serializer(assignment)
        return Response(serializer.data, status=status.HTTP_200_OK)
