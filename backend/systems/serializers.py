from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from assignments.models import Assignment
from employees.models import Employee
from employees.serializers import EmployeeSummarySerializer
from maintenance.models import MaintenanceRecord

from .models import System


class SystemAssignmentHistorySerializer(serializers.ModelSerializer):
    employee = EmployeeSummarySerializer(read_only=True)

    class Meta:
        model = Assignment
        fields = [
            'id',
            'employee',
            'assigned_date',
            'returned_date',
            'office_location',
            'remarks',
            'is_active',
            'created_at',
        ]


class SystemMaintenanceHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceRecord
        fields = [
            'id',
            'maintenance_type',
            'maintenance_date',
            'purchase_date',
            'warranty_expiry_date',
            'performed_by',
            'cost',
            'status',
            'notes',
            'created_at',
        ]


class SystemSerializer(serializers.ModelSerializer):
    """Full serializer for registering, updating, and reading computer systems."""

    # Read-only computed relationship fields
    assigned_employee = serializers.SerializerMethodField()
    assigned_employee_name = serializers.SerializerMethodField()
    department = serializers.CharField(required=False, allow_blank=True, default='')
    office_location = serializers.CharField(required=False, allow_blank=True, default='')
    assigned_date = serializers.DateField(required=False, allow_null=True)
    remarks = serializers.CharField(required=False, allow_blank=True, default='')

    # Write-only employee & maintenance helper fields for unified registration form
    employee_pk = serializers.PrimaryKeyRelatedField(
        queryset=Employee.objects.all(),
        required=False,
        allow_null=True,
        write_only=True,
    )
    employee_id = serializers.CharField(required=False, allow_blank=True, write_only=True)
    employee_name = serializers.CharField(required=False, allow_blank=True, write_only=True)
    employee_email = serializers.EmailField(required=False, allow_blank=True, write_only=True)
    designation = serializers.CharField(required=False, allow_blank=True, write_only=True)
    maintenance_notes = serializers.CharField(required=False, allow_blank=True, write_only=True)

    # Nested histories (included on detail responses)
    assignment_history = serializers.SerializerMethodField()
    maintenance_records = serializers.SerializerMethodField()

    class Meta:
        model = System
        fields = [
            'id',
            'system_id',
            'asset_number',
            'computer_name',
            'manufacturer',
            'model',
            'serial_number',
            'processor',
            'ram',
            'storage_capacity',
            'operating_system',
            'operating_system_version',
            'status',
            'purchase_date',
            'warranty_expiry_date',
            'last_maintenance_date',
            # Assignment & employee fields
            'assigned_employee',
            'assigned_employee_name',
            'department',
            'office_location',
            'assigned_date',
            'remarks',
            # Write-only registration helpers
            'employee_pk',
            'employee_id',
            'employee_name',
            'employee_email',
            'designation',
            'maintenance_notes',
            # Histories
            'assignment_history',
            'maintenance_records',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'system_id', 'created_at', 'updated_at']

    def get_assigned_employee(self, obj):
        assignment = obj.current_assignment
        if assignment and assignment.employee:
            return EmployeeSummarySerializer(assignment.employee).data
        return None

    def get_assigned_employee_name(self, obj):
        assignment = obj.current_assignment
        if assignment and assignment.employee:
            return assignment.employee.name
        return ''

    def get_assignment_history(self, obj):
        if not self.context.get('include_history', False):
            return None
        assignments = obj.assignments.select_related('employee').all()
        return SystemAssignmentHistorySerializer(assignments, many=True).data

    def get_maintenance_records(self, obj):
        if not self.context.get('include_history', False):
            return None
        records = obj.maintenance_records.all()
        return SystemMaintenanceHistorySerializer(records, many=True).data

    def to_representation(self, instance):
        data = super().to_representation(instance)
        assignment = instance.current_assignment
        if assignment:
            data['department'] = assignment.employee.department if assignment.employee else ''
            data['office_location'] = assignment.office_location or ''
            data['assigned_date'] = (
                assignment.assigned_date.isoformat() if assignment.assigned_date else None
            )
            data['remarks'] = assignment.remarks or ''
        else:
            data['department'] = ''
            data['office_location'] = ''
            data['assigned_date'] = None
            data['remarks'] = ''

        if not self.context.get('include_history', False):
            data.pop('assignment_history', None)
            data.pop('maintenance_records', None)
        return data

    def validate_asset_number(self, value):
        cleaned = value.strip()
        qs = System.objects.filter(asset_number__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A computer with this Asset Number already exists.')
        return cleaned

    def validate_serial_number(self, value):
        cleaned = value.strip()
        qs = System.objects.filter(serial_number__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('A computer with this Serial Number already exists.')
        return cleaned

    def validate(self, attrs):
        purchase_date = attrs.get(
            'purchase_date', getattr(self.instance, 'purchase_date', None)
        )
        warranty_expiry_date = attrs.get(
            'warranty_expiry_date', getattr(self.instance, 'warranty_expiry_date', None)
        )
        if purchase_date and warranty_expiry_date and warranty_expiry_date < purchase_date:
            raise serializers.ValidationError(
                {'warranty_expiry_date': 'Warranty expiry date cannot be earlier than purchase date.'}
            )

        status_value = attrs.get('status', getattr(self.instance, 'status', System.STATUS_AVAILABLE))
        employee_pk = attrs.get('employee_pk', None)
        emp_id = (attrs.get('employee_id') or '').strip()
        emp_name = (attrs.get('employee_name') or '').strip()
        emp_email = (attrs.get('employee_email') or '').strip().lower()
        department = (attrs.get('department') or '').strip()
        designation = (attrs.get('designation') or '').strip()

        has_inline_employee = any([emp_id, emp_name, emp_email, department, designation])

        if has_inline_employee and not employee_pk:
            missing = {}
            if not emp_id:
                missing['employee_id'] = 'Employee ID is required when registering employee details.'
            if not emp_name:
                missing['employee_name'] = 'Employee Name is required when registering employee details.'
            if not emp_email:
                missing['employee_email'] = 'Email Address is required when registering employee details.'
            if not department:
                missing['department'] = 'Department is required when registering employee details.'
            if not designation:
                missing['designation'] = 'Designation is required when registering employee details.'
            if missing:
                raise serializers.ValidationError(missing)

            existing_by_id = Employee.objects.filter(employee_id__iexact=emp_id).first()
            existing_by_email = Employee.objects.filter(email__iexact=emp_email).first()
            if existing_by_id and existing_by_email and existing_by_id.pk != existing_by_email.pk:
                raise serializers.ValidationError(
                    {
                        'employee_email': (
                            'This email belongs to a different Employee ID. '
                            'Please verify Employee ID and Email Address.'
                        )
                    }
                )
            if not existing_by_id and existing_by_email:
                raise serializers.ValidationError(
                    {'employee_email': 'An employee with this email address already exists.'}
                )

        if status_value == System.STATUS_ASSIGNED:
            has_existing_active = (
                self.instance is not None
                and self.instance.current_assignment is not None
                and self.instance.current_assignment.employee is not None
            )
            if not employee_pk and not has_inline_employee and not has_existing_active:
                raise serializers.ValidationError(
                    {
                        'employee_id': (
                            'Employee details are required when System Status is set to Assigned.'
                        )
                    }
                )

        return attrs

    def _resolve_employee(self, validated_data):
        employee_pk = validated_data.pop('employee_pk', None)
        emp_id = (validated_data.pop('employee_id', '') or '').strip()
        emp_name = (validated_data.pop('employee_name', '') or '').strip()
        emp_email = (validated_data.pop('employee_email', '') or '').strip().lower()
        department = (validated_data.pop('department', '') or '').strip()
        designation = (validated_data.pop('designation', '') or '').strip()

        if employee_pk is not None:
            return employee_pk, True

        if emp_id and emp_name and emp_email:
            employee, created = Employee.objects.get_or_create(
                employee_id__iexact=emp_id,
                defaults={
                    'employee_id': emp_id,
                    'name': emp_name,
                    'email': emp_email,
                    'department': department,
                    'designation': designation,
                },
            )
            if not created:
                employee.name = emp_name
                employee.email = emp_email
                employee.department = department
                employee.designation = designation
                employee.save()
            return employee, True

        return None, False

    def _sync_assignment(
        self,
        system,
        employee,
        employee_provided,
        assigned_date,
        office_location,
        remarks,
        assignment_fields_present,
    ):
        active = (
            system.assignments.filter(is_active=True)
            .order_by('-assigned_date', '-id')
            .first()
        )

        if system.status == System.STATUS_ASSIGNED:
            target_employee = employee if employee_provided else (active.employee if active else None)
            if target_employee is None:
                return
            eff_date = assigned_date or (active.assigned_date if active else None) or timezone.localdate()
            eff_location = (
                office_location
                if 'office_location' in assignment_fields_present
                else (active.office_location if active else '')
            )
            eff_remarks = (
                remarks
                if 'remarks' in assignment_fields_present
                else (active.remarks if active else '')
            )

            if active and active.employee_id == target_employee.id:
                active.assigned_date = eff_date
                active.office_location = eff_location
                active.remarks = eff_remarks
                active.save()
            else:
                system.assignments.filter(is_active=True).update(
                    is_active=False,
                    returned_date=timezone.localdate(),
                )
                Assignment.objects.create(
                    system=system,
                    employee=target_employee,
                    assigned_date=eff_date,
                    office_location=eff_location,
                    remarks=eff_remarks,
                    is_active=True,
                )
        else:
            if active and active.employee_id is not None:
                active.is_active = False
                active.returned_date = timezone.localdate()
                active.save(update_fields=['is_active', 'returned_date', 'updated_at'])
                active = None

            if office_location or remarks or assigned_date:
                if active:
                    if 'assigned_date' in assignment_fields_present:
                        active.assigned_date = assigned_date
                    if 'office_location' in assignment_fields_present:
                        active.office_location = office_location
                    if 'remarks' in assignment_fields_present:
                        active.remarks = remarks
                    active.save()
                else:
                    Assignment.objects.create(
                        system=system,
                        employee=None,
                        assigned_date=assigned_date,
                        office_location=office_location,
                        remarks=remarks,
                        is_active=True,
                    )

    @transaction.atomic
    def create(self, validated_data):
        assignment_fields_present = {
            k for k in ('assigned_date', 'office_location', 'remarks') if k in validated_data
        }
        assigned_date = validated_data.pop('assigned_date', None)
        office_location = validated_data.pop('office_location', '') or ''
        remarks = validated_data.pop('remarks', '') or ''
        maintenance_notes = validated_data.pop('maintenance_notes', '') or ''

        employee, employee_provided = self._resolve_employee(validated_data)
        system = System.objects.create(**validated_data)

        self._sync_assignment(
            system=system,
            employee=employee,
            employee_provided=employee_provided,
            assigned_date=assigned_date,
            office_location=office_location,
            remarks=remarks,
            assignment_fields_present=assignment_fields_present,
        )

        if system.last_maintenance_date:
            MaintenanceRecord.objects.create(
                system=system,
                maintenance_type='Initial / Recorded Maintenance',
                maintenance_date=system.last_maintenance_date,
                purchase_date=system.purchase_date,
                warranty_expiry_date=system.warranty_expiry_date,
                notes=maintenance_notes or 'Recorded during system registration.',
                status=MaintenanceRecord.STATUS_COMPLETED,
            )

        return system

    @transaction.atomic
    def update(self, instance, validated_data):
        assignment_fields_present = {
            k for k in ('assigned_date', 'office_location', 'remarks') if k in validated_data
        }
        assigned_date = validated_data.pop('assigned_date', None)
        office_location = validated_data.pop('office_location', '') or ''
        remarks = validated_data.pop('remarks', '') or ''
        maintenance_notes = validated_data.pop('maintenance_notes', '') or ''

        prev_maintenance_date = instance.last_maintenance_date
        employee, employee_provided = self._resolve_employee(validated_data)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        self._sync_assignment(
            system=instance,
            employee=employee,
            employee_provided=employee_provided,
            assigned_date=assigned_date,
            office_location=office_location,
            remarks=remarks,
            assignment_fields_present=assignment_fields_present,
        )

        if (
            instance.last_maintenance_date
            and instance.last_maintenance_date != prev_maintenance_date
            and not instance.maintenance_records.filter(
                maintenance_date=instance.last_maintenance_date
            ).exists()
        ):
            MaintenanceRecord.objects.create(
                system=instance,
                maintenance_type='Updated Maintenance Log',
                maintenance_date=instance.last_maintenance_date,
                purchase_date=instance.purchase_date,
                warranty_expiry_date=instance.warranty_expiry_date,
                notes=maintenance_notes or 'Updated via system record.',
                status=MaintenanceRecord.STATUS_COMPLETED,
            )

        return instance
