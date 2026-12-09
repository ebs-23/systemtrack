from django.db import models


class Assignment(models.Model):
    """Links a computer system to an employee, location, and assignment lifecycle."""

    system = models.ForeignKey(
        'systems.System',
        on_delete=models.CASCADE,
        related_name='assignments',
    )
    employee = models.ForeignKey(
        'employees.Employee',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assignments',
    )
    assigned_date = models.DateField(null=True, blank=True)
    returned_date = models.DateField(null=True, blank=True)
    office_location = models.CharField(max_length=150, blank=True, default='')
    remarks = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_active', '-assigned_date', '-id']
        verbose_name = 'Assignment'
        verbose_name_plural = 'Assignments'

    def __str__(self):
        emp_label = self.employee.name if self.employee else 'Unassigned'
        return f'{self.system.system_id} -> {emp_label}'
