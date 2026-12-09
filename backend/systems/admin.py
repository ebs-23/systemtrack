from django.contrib import admin

from .models import System


@admin.register(System)
class SystemAdmin(admin.ModelAdmin):
    list_display = (
        'system_id',
        'asset_number',
        'computer_name',
        'serial_number',
        'manufacturer',
        'model',
        'status',
    )
    list_filter = ('status', 'manufacturer', 'operating_system')
    search_fields = ('system_id', 'asset_number', 'computer_name', 'serial_number')
