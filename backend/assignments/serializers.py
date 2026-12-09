from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from employees.serializers import EmployeeSummarySerializer
from systems.models import System

from .models import Assignment


class AssignmentSystemSummarySerializer(serializers.ModelSerializer):
    """Lightweight system summary nested inside assignment payloads."""

    class Meta:
        model = System
        fields = ['id', 'system_id', 'computer_name', 'asset_number', 'serial_number', 'status']


class AssignmentSerializer(serializers.ModelSerializer):
    """Serializer for creating, updating, and viewing computer assignments."""

    system_summary = AssignmentSystemSummarySerializer(source='system', read_only=True)
    employee_summary = EmployeeSummarySerializer(source='employee', read_only=True)

    class Meta:
        model = Assignment
        fields = [
            'id',
            'system',
            'system_summary',
            'employee',
            'employee_summary',
            'assigned_date',
            'returned_date',
            'office_location',
            'remarks',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        is_active = attrs.get('is_active', getattr(self.instance, 'is_active', True))
        employee = attrs.get('employee', getattr(self.instance, 'employee', None))
        assigned_date = attrs.get('assigned_date', getattr(self.instance, 'assigned_date', None))
        returned_date = attrs.get('returned_date', getattr(self.instance, 'returned_date', None))

        if is_active and employee is None:
            raise serializers.ValidationError(
                {'employee': 'Please select an employee for an active assignment.'}
            )
        if assigned_date and returned_date and returned_date < assigned_date:
            raise serializers.ValidationError(
                {'returned_date': 'Returned date cannot be earlier than assigned date.'}
            )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        system = validated_data['system']
        is_active = validated_data.get('is_active', True)
        if not validated_data.get('assigned_date'):
            validated_data['assigned_date'] = timezone.localdate()

        if is_active:
            Assignment.objects.filter(system=system, is_active=True).update(
                is_active=False,
                returned_date=timezone.localdate(),
            )
            system.status = System.STATUS_ASSIGNED
            system.save(update_fields=['status', 'updated_at'])

        return super().create(validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        assignment = super().update(instance, validated_data)
        system = assignment.system

        if assignment.is_active and assignment.employee_id:
            Assignment.objects.filter(system=system, is_active=True).exclude(
                pk=assignment.pk
            ).update(is_active=False, returned_date=timezone.localdate())
            if system.status != System.STATUS_ASSIGNED:
                system.status = System.STATUS_ASSIGNED
                system.save(update_fields=['status', 'updated_at'])
        elif not assignment.is_active:
            has_other_active = Assignment.objects.filter(
                system=system, is_active=True, employee__isnull=False
            ).exists()
            if not has_other_active and system.status == System.STATUS_ASSIGNED:
                system.status = System.STATUS_AVAILABLE
                system.save(update_fields=['status', 'updated_at'])

        return assignment
