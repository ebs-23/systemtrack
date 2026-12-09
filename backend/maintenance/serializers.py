from django.db import transaction
from django.db.models import Max
from rest_framework import serializers

from systems.models import System

from .models import MaintenanceRecord


class MaintenanceSystemSummarySerializer(serializers.ModelSerializer):
    """Lightweight system summary nested inside maintenance records."""

    class Meta:
        model = System
        fields = ['id', 'system_id', 'computer_name', 'asset_number', 'status']


class MaintenanceRecordSerializer(serializers.ModelSerializer):
    """Serializer for system maintenance logs with automatic system date sync."""

    system_summary = MaintenanceSystemSummarySerializer(source='system', read_only=True)
    update_system_status = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = MaintenanceRecord
        fields = [
            'id',
            'system',
            'system_summary',
            'maintenance_type',
            'maintenance_date',
            'purchase_date',
            'warranty_expiry_date',
            'performed_by',
            'cost',
            'status',
            'notes',
            'update_system_status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        purchase_date = attrs.get('purchase_date', getattr(self.instance, 'purchase_date', None))
        warranty_expiry_date = attrs.get(
            'warranty_expiry_date', getattr(self.instance, 'warranty_expiry_date', None)
        )
        if purchase_date and warranty_expiry_date and warranty_expiry_date < purchase_date:
            raise serializers.ValidationError(
                {'warranty_expiry_date': 'Warranty expiry date cannot be before purchase date.'}
            )
        return attrs

    def _sync_system(self, record, update_status=False):
        system = record.system
        latest_date = (
            system.maintenance_records.aggregate(latest=Max('maintenance_date')).get('latest')
        )
        fields_to_update = ['updated_at']

        if latest_date and (
            system.last_maintenance_date is None or latest_date >= system.last_maintenance_date
        ):
            system.last_maintenance_date = latest_date
            fields_to_update.append('last_maintenance_date')

        if record.purchase_date and not system.purchase_date:
            system.purchase_date = record.purchase_date
            fields_to_update.append('purchase_date')

        if record.warranty_expiry_date:
            system.warranty_expiry_date = record.warranty_expiry_date
            fields_to_update.append('warranty_expiry_date')

        if update_status:
            if record.status == MaintenanceRecord.STATUS_IN_PROGRESS:
                system.status = System.STATUS_MAINTENANCE
                fields_to_update.append('status')
            elif record.status == MaintenanceRecord.STATUS_COMPLETED:
                has_active_emp = system.assignments.filter(
                    is_active=True, employee__isnull=False
                ).exists()
                system.status = (
                    System.STATUS_ASSIGNED if has_active_emp else System.STATUS_AVAILABLE
                )
                fields_to_update.append('status')

        system.save(update_fields=list(set(fields_to_update)))

    @transaction.atomic
    def create(self, validated_data):
        update_status = validated_data.pop('update_system_status', False)
        record = super().create(validated_data)
        self._sync_system(record, update_status=update_status)
        return record

    @transaction.atomic
    def update(self, instance, validated_data):
        update_status = validated_data.pop('update_system_status', False)
        record = super().update(instance, validated_data)
        self._sync_system(record, update_status=update_status)
        return record
