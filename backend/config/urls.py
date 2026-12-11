from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

from systems.views import DashboardStatsView, ReportsAnalyticsView


def root_api_info(request):
    """Provide a helpful JSON overview when visiting the Django root URL."""
    return JsonResponse(
        {
            'service': 'Computer Inventory Management System API',
            'status': 'running',
            'frontend_url': 'http://localhost:3000',
            'endpoints': {
                'health': '/api/health/',
                'login': '/api/auth/login/',
                'dashboard': '/api/dashboard/',
                'systems': '/api/systems/',
                'employees': '/api/employees/',
                'assignments': '/api/assignments/',
                'maintenance': '/api/maintenance/',
                'reports': '/api/reports/',
                'django_admin': '/admin/',
            },
        }
    )


urlpatterns = [
    path('', root_api_info, name='api-root'),
    path('admin/', admin.site.urls),
    path('api-auth/', include('rest_framework.urls')),
    path('api/', include('accounts.urls')),
    path('api/systems/', include('systems.urls')),
    path('api/employees/', include('employees.urls')),
    path('api/assignments/', include('assignments.urls')),
    path('api/maintenance/', include('maintenance.urls')),
    path('api/dashboard/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('api/reports/', ReportsAnalyticsView.as_view(), name='reports-analytics'),
]
