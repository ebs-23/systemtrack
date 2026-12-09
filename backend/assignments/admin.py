from django.contrib import admin

from .models import Assignment


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ('system', 'employee', 'office_location', 'assigned_date', 'is_active')
    list_filter = ('is_active', 'office_location')
    search_fields = ('system__system_id', 'system__computer_name', 'employee__name')
