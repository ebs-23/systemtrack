import re
from django.db import models


class System(models.Model):
    """Represents a registered company computer / IT asset."""

    STATUS_ASSIGNED = 'Assigned'
    STATUS_AVAILABLE = 'Available'
    STATUS_MAINTENANCE = 'Under Maintenance'

    STATUS_CHOICES = [
        (STATUS_ASSIGNED, 'Assigned'),
        (STATUS_AVAILABLE, 'Available'),
        (STATUS_MAINTENANCE, 'Under Maintenance'),
    ]

    system_id = models.CharField(max_length=32, unique=True, editable=False, db_index=True)
    asset_number = models.CharField(max_length=80, unique=True, db_index=True)
    computer_name = models.CharField(max_length=150)
    manufacturer = models.CharField(max_length=100)
    model = models.CharField(max_length=120)
    serial_number = models.CharField(max_length=120, unique=True, db_index=True)
    processor = models.CharField(max_length=150)
    ram = models.CharField(max_length=60)
    storage_capacity = models.CharField(max_length=60)
    operating_system = models.CharField(max_length=100)
    operating_system_version = models.CharField(max_length=100)
    status = models.CharField(
        max_length=32,
        choices=STATUS_CHOICES,
        default=STATUS_AVAILABLE,
        db_index=True,
    )

    purchase_date = models.DateField(null=True, blank=True)
    warranty_expiry_date = models.DateField(null=True, blank=True)
    last_maintenance_date = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', '-id']
        verbose_name = 'System'
        verbose_name_plural = 'Systems'

    @classmethod
    def generate_next_system_id(cls):
        """Generate a unique sequential system identifier such as SYS-0001."""
        max_num = 0
        for existing_id in cls.objects.values_list('system_id', flat=True):
            match = re.search(r'(\d+)$', existing_id or '')
            if match:
                max_num = max(max_num, int(match.group(1)))
        next_num = max_num + 1
        candidate = f'SYS-{next_num:04d}'
        while cls.objects.filter(system_id=candidate).exists():
            next_num += 1
            candidate = f'SYS-{next_num:04d}'
        return candidate

    def save(self, *args, **kwargs):
        if not self.system_id:
            self.system_id = self.generate_next_system_id()
        super().save(*args, **kwargs)

    @property
    def current_assignment(self):
        """Return the active assignment for this system, if one exists."""
        prefetched = getattr(self, '_prefetched_active_assignments', None)
        if prefetched is not None:
            return prefetched[0] if prefetched else None
        return (
            self.assignments.select_related('employee')
            .filter(is_active=True)
            .order_by('-assigned_date', '-id')
            .first()
        )

    def __str__(self):
        return f'{self.system_id} - {self.computer_name} ({self.asset_number})'
