from django.db import models


class Employee(models.Model):
    """Represents a company employee who can be assigned computer systems."""

    employee_id = models.CharField(max_length=50, unique=True, db_index=True)
    name = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    department = models.CharField(max_length=100, db_index=True)
    designation = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Employee'
        verbose_name_plural = 'Employees'

    def __str__(self):
        return f'{self.name} ({self.employee_id})'
