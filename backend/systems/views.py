from datetime import timedelta

from django.db.models import Count, OuterRef, Prefetch, Q, Subquery, Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsStaffAdministrator
from assignments.models import Assignment
from employees.models import Employee
from maintenance.models import MaintenanceRecord
from maintenance.serializers import MaintenanceRecordSerializer

from .models import System
from .serializers import SystemSerializer


class SystemViewSet(viewsets.ModelViewSet):
    """CRUD API for registered computer systems with search, filter, sort, and pagination."""

    serializer_class = SystemSerializer
    permission_classes = [IsStaffAdministrator]
    search_fields = [
        'system_id',
        'asset_number',
        'computer_name',
        'manufacturer',
        'model',
        'serial_number',
        'processor',
        'operating_system',
        'assignments__employee__name',
        'assignments__employee__employee_id',
        'assignments__employee__department',
    ]
    ordering_fields = [
        'id',
        'system_id',
        'computer_name',
        'asset_number',
        'serial_number',
        'manufacturer',
        'processor',
        'ram',
        'status',
        'purchase_date',
        'warranty_expiry_date',
        'created_at',
        'assigned_employee_sort',
        'department_sort',
    ]
    ordering = ['-created_at', '-id']

    def get_queryset(self):
        active_assignments = Assignment.objects.select_related('employee').filter(is_active=True)
        active_emp_subquery = Assignment.objects.filter(
            system=OuterRef('pk'), is_active=True, employee__isnull=False
        ).order_by('-assigned_date', '-id')

        queryset = (
            System.objects.prefetch_related(
                Prefetch(
                    'assignments',
                    queryset=active_assignments.order_by('-assigned_date', '-id'),
                    to_attr='_prefetched_active_assignments',
                )
            )
            .annotate(
                assigned_employee_sort=Subquery(
                    active_emp_subquery.values('employee__name')[:1]
                ),
                department_sort=Subquery(
                    active_emp_subquery.values('employee__department')[:1]
                ),
            )
            .distinct()
        )

        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)

        department_param = self.request.query_params.get('department')
        if department_param:
            if department_param == '__unassigned__':
                queryset = queryset.filter(
                    ~Q(assignments__is_active=True, assignments__employee__isnull=False)
                )
            else:
                queryset = queryset.filter(
                    assignments__is_active=True,
                    assignments__employee__department__iexact=department_param,
                )

        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if self.action in ('retrieve', 'create', 'update', 'partial_update'):
            context['include_history'] = True
        return context

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        system = serializer.save()
        # Re-fetch with prefetched active assignments for consistent response
        fresh = self.get_queryset().get(pk=system.pk)
        out = self.get_serializer(fresh)
        return Response(out.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        system = serializer.save()
        fresh = self.get_queryset().get(pk=system.pk)
        out = self.get_serializer(fresh)
        return Response(out.data)


class DashboardStatsView(APIView):
    """Return live PostgreSQL-aggregated dashboard KPIs and breakdowns."""

    permission_classes = [IsStaffAdministrator]

    def get(self, request):
        today = timezone.localdate()
        soon_cutoff = today + timedelta(days=60)

        total_systems = System.objects.count()
        assigned_systems = System.objects.filter(status=System.STATUS_ASSIGNED).count()
        available_systems = System.objects.filter(status=System.STATUS_AVAILABLE).count()
        maintenance_systems = System.objects.filter(status=System.STATUS_MAINTENANCE).count()

        total_employees = Employee.objects.count()
        active_assignments = Assignment.objects.filter(
            is_active=True, employee__isnull=False
        ).count()
        total_maintenance_records = MaintenanceRecord.objects.count()

        departments_breakdown = list(
            Assignment.objects.filter(is_active=True, employee__isnull=False)
            .values('employee__department')
            .annotate(count=Count('system', distinct=True))
            .order_by('-count', 'employee__department')
        )
        departments_formatted = [
            {'department': row['employee__department'], 'count': row['count']}
            for row in departments_breakdown
        ]

        os_breakdown = list(
            System.objects.values('operating_system')
            .annotate(count=Count('id'))
            .order_by('-count', 'operating_system')
        )

        status_breakdown = [
            {'status': System.STATUS_ASSIGNED, 'count': assigned_systems},
            {'status': System.STATUS_AVAILABLE, 'count': available_systems},
            {'status': System.STATUS_MAINTENANCE, 'count': maintenance_systems},
        ]

        expiring_soon_qs = System.objects.filter(
            warranty_expiry_date__gte=today,
            warranty_expiry_date__lte=soon_cutoff,
        ).order_by('warranty_expiry_date')[:5]

        warranty_expiring_soon = [
            {
                'id': s.id,
                'system_id': s.system_id,
                'computer_name': s.computer_name,
                'asset_number': s.asset_number,
                'warranty_expiry_date': s.warranty_expiry_date.isoformat(),
                'days_remaining': (s.warranty_expiry_date - today).days,
            }
            for s in expiring_soon_qs
        ]
        watchlist_qs = System.objects.filter(
            warranty_expiry_date__isnull=False,
            warranty_expiry_date__lte=soon_cutoff,
        ).order_by('warranty_expiry_date')[:6]
        warranty_watchlist = [
            {
                'id': s.id,
                'system_id': s.system_id,
                'computer_name': s.computer_name,
                'asset_number': s.asset_number,
                'warranty_expiry_date': s.warranty_expiry_date.isoformat(),
                'days_remaining': (s.warranty_expiry_date - today).days,
            }
            for s in watchlist_qs
        ]
        expired_warranties_count = System.objects.filter(
            warranty_expiry_date__lt=today
        ).count()

        active_assignments_prefetch = Prefetch(
            'assignments',
            queryset=Assignment.objects.select_related('employee')
            .filter(is_active=True)
            .order_by('-assigned_date', '-id'),
            to_attr='_prefetched_active_assignments',
        )
        recent_systems_qs = System.objects.prefetch_related(active_assignments_prefetch).order_by(
            '-created_at', '-id'
        )[:5]
        recent_systems = SystemSerializer(recent_systems_qs, many=True).data

        recent_maintenance_qs = MaintenanceRecord.objects.select_related('system').order_by(
            '-maintenance_date', '-id'
        )[:5]
        recent_maintenance = MaintenanceRecordSerializer(recent_maintenance_qs, many=True).data

        return Response(
            {
                'total_systems': total_systems,
                'assigned_systems': assigned_systems,
                'available_systems': available_systems,
                'maintenance_systems': maintenance_systems,
                'total_employees': total_employees,
                'active_assignments': active_assignments,
                'total_maintenance_records': total_maintenance_records,
                'departments_breakdown': departments_formatted,
                'os_breakdown': os_breakdown,
                'status_breakdown': status_breakdown,
                'warranty_expiring_soon': warranty_expiring_soon,
                'warranty_watchlist': warranty_watchlist,
                'expired_warranties_count': expired_warranties_count,
                'recent_systems': recent_systems,
                'recent_maintenance': recent_maintenance,
            }
        )


class ReportsAnalyticsView(APIView):
    """Return aggregated inventory, warranty, manufacturer, and maintenance cost analytics."""

    permission_classes = [IsStaffAdministrator]

    def get(self, request):
        today = timezone.localdate()
        soon_cutoff = today + timedelta(days=60)

        manufacturer_breakdown = list(
            System.objects.values('manufacturer')
            .annotate(count=Count('id'))
            .order_by('-count', 'manufacturer')
        )
        os_breakdown = list(
            System.objects.values('operating_system')
            .annotate(count=Count('id'))
            .order_by('-count', 'operating_system')
        )
        department_allocation = [
            {'department': row['employee__department'], 'count': row['count']}
            for row in (
                Assignment.objects.filter(is_active=True, employee__isnull=False)
                .values('employee__department')
                .annotate(count=Count('system', distinct=True))
                .order_by('-count', 'employee__department')
            )
        ]

        warranty_summary = {
            'active': System.objects.filter(warranty_expiry_date__gt=soon_cutoff).count(),
            'expiring_soon': System.objects.filter(
                warranty_expiry_date__gte=today, warranty_expiry_date__lte=soon_cutoff
            ).count(),
            'expired': System.objects.filter(warranty_expiry_date__lt=today).count(),
            'unspecified': System.objects.filter(warranty_expiry_date__isnull=True).count(),
        }

        maintenance_agg = MaintenanceRecord.objects.aggregate(
            total_cost=Sum('cost'),
            total_records=Count('id'),
        )
        maintenance_by_type = list(
            MaintenanceRecord.objects.values('maintenance_type')
            .annotate(count=Count('id'), total_cost=Sum('cost'))
            .order_by('-count')
        )

        return Response(
            {
                'manufacturer_breakdown': manufacturer_breakdown,
                'os_breakdown': os_breakdown,
                'department_allocation': department_allocation,
                'warranty_summary': warranty_summary,
                'maintenance_summary': {
                    'total_records': maintenance_agg['total_records'] or 0,
                    'total_cost': float(maintenance_agg['total_cost'] or 0),
                    'by_type': [
                        {
                            'maintenance_type': row['maintenance_type'],
                            'count': row['count'],
                            'total_cost': float(row['total_cost'] or 0),
                        }
                        for row in maintenance_by_type
                    ],
                },
            }
        )
