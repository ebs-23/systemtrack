from django.contrib import admin

from .models import MaintenanceRecord


@admin.register(MaintenanceRecord)
class MaintenanceRecordAdmin(admin.ModelAdmin):
    list_display = ('system', 'maintenance_type', 'maintenance_date', 'status', 'performed_by')
    list_filter = ('status', 'maintenance_type')
    search_fields = ('system__system_id', 'system__computer_name', 'performed_by')
