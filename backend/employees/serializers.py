from rest_framework import serializers

from .models import Employee


class EmployeeSummarySerializer(serializers.ModelSerializer):
    """Lightweight employee representation for nested system and assignment responses."""

    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'name', 'email', 'department', 'designation']


class EmployeeSerializer(serializers.ModelSerializer):
    """Full employee serializer with active assigned system count."""

    active_systems_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Employee
        fields = [
            'id',
            'employee_id',
            'name',
            'email',
            'department',
            'designation',
            'active_systems_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'active_systems_count', 'created_at', 'updated_at']

    def validate_employee_id(self, value):
        cleaned = value.strip()
        qs = Employee.objects.filter(employee_id__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('An employee with this Employee ID already exists.')
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        qs = Employee.objects.filter(email__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('An employee with this email address already exists.')
        return cleaned
