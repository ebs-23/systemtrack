from django.db import models


class MaintenanceRecord(models.Model):
    """Tracks hardware/software maintenance, repairs, and warranty milestones."""

    STATUS_SCHEDULED = 'Scheduled'
    STATUS_IN_PROGRESS = 'In Progress'
    STATUS_COMPLETED = 'Completed'

    STATUS_CHOICES = [
        (STATUS_SCHEDULED, 'Scheduled'),
        (STATUS_IN_PROGRESS, 'In Progress'),
        (STATUS_COMPLETED, 'Completed'),
    ]

    system = models.ForeignKey(
        'systems.System',
        on_delete=models.CASCADE,
        related_name='maintenance_records',
    )
    maintenance_type = models.CharField(max_length=80, default='Routine Maintenance')
    maintenance_date = models.DateField()
    purchase_date = models.DateField(null=True, blank=True)
    warranty_expiry_date = models.DateField(null=True, blank=True)
    performed_by = models.CharField(max_length=150, blank=True, default='')
    cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(
        max_length=32,
        choices=STATUS_CHOICES,
        default=STATUS_COMPLETED,
    )
    notes = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-maintenance_date', '-id']
        verbose_name = 'Maintenance Record'
        verbose_name_plural = 'Maintenance Records'

    def __str__(self):
        return f'{self.system.system_id} - {self.maintenance_type} ({self.maintenance_date})'
