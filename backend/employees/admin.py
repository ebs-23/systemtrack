from django.contrib import admin

from .models import Employee


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ('employee_id', 'name', 'email', 'department', 'designation')
    search_fields = ('employee_id', 'name', 'email', 'department')
    list_filter = ('department',)
