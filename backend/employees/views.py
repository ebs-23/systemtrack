from django.db.models import Count, Q
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsStaffAdministrator

from .models import Employee
from .serializers import EmployeeSerializer


class EmployeeViewSet(viewsets.ModelViewSet):
    """CRUD API endpoints for company employees."""

    serializer_class = EmployeeSerializer
    permission_classes = [IsStaffAdministrator]
    search_fields = ['employee_id', 'name', 'email', 'department', 'designation']
    filterset_fields = ['department']
    ordering_fields = ['name', 'employee_id', 'department', 'created_at']
    ordering = ['name']

    def get_queryset(self):
        return Employee.objects.annotate(
            active_systems_count=Count(
                'assignments',
                filter=Q(assignments__is_active=True),
                distinct=True,
            )
        ).order_by('name')

    @action(detail=False, methods=['get'])
    def departments(self, request):
        """Return distinct sorted department names for UI filters."""
        departments = (
            Employee.objects.exclude(department='')
            .values_list('department', flat=True)
            .distinct()
            .order_by('department')
        )
        return Response(list(departments))
