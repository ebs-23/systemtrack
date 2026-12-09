from datetime import date, timedelta

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from assignments.models import Assignment
from employees.models import Employee
from maintenance.models import MaintenanceRecord
from systems.models import System

User = get_user_model()


class ComputerInventoryAPITests(APITestCase):
    """End-to-end REST API tests against PostgreSQL for Computer Inventory System."""

    def setUp(self):
        self.admin = User.objects.create_user(
            username='itadmin',
            email='itadmin@company.local',
            password='StrongPassword123!',
            is_staff=True,
            is_superuser=True,
        )
        self.regular_user = User.objects.create_user(
            username='viewer',
            email='viewer@company.local',
            password='StrongPassword123!',
            is_staff=False,
        )

    def _authenticate_admin(self):
        res = self.client.post(
            '/api/auth/login/',
            {'username': 'itadmin', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        return res.data

    def test_unauthenticated_and_non_staff_access_blocked(self):
        self.assertEqual(self.client.get('/api/systems/').status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(
            self.client.get('/api/employees/').status_code, status.HTTP_401_UNAUTHORIZED
        )
        self.assertEqual(
            self.client.get('/api/dashboard/').status_code, status.HTTP_401_UNAUTHORIZED
        )

        # Non-staff user login should fail
        login_res = self.client.post(
            '/api/auth/login/',
            {'username': 'viewer', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Even if authenticated directly via force_authenticate, non-staff is forbidden
        self.client.force_authenticate(user=self.regular_user)
        self.assertEqual(self.client.get('/api/systems/').status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.get('/api/employees/').status_code, status.HTTP_403_FORBIDDEN)

    def test_register_system_with_employee_assignment_and_maintenance(self):
        self._authenticate_admin()

        payload = {
            'asset_number': 'AST-1001',
            'computer_name': 'ENG-MAC-01',
            'manufacturer': 'Apple',
            'model': 'MacBook Pro 16',
            'serial_number': 'C02ABC12345',
            'processor': 'Apple M3 Pro',
            'ram': '36 GB',
            'storage_capacity': '1 TB SSD',
            'operating_system': 'macOS',
            'operating_system_version': 'Sequoia 15.2',
            'status': 'Assigned',
            'employee_id': 'EMP-001',
            'employee_name': 'Alice Johnson',
            'employee_email': 'alice@company.local',
            'department': 'Engineering',
            'designation': 'Senior Software Engineer',
            'assigned_date': '2026-01-15',
            'office_location': 'HQ Floor 4',
            'remarks': 'Primary workstation',
            'purchase_date': '2025-12-01',
            'warranty_expiry_date': '2028-12-01',
            'last_maintenance_date': '2026-02-01',
        }

        res = self.client.post('/api/systems/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data['system_id'].startswith('SYS-'))
        self.assertEqual(res.data['assigned_employee']['name'], 'Alice Johnson')
        self.assertEqual(res.data['department'], 'Engineering')
        self.assertEqual(res.data['office_location'], 'HQ Floor 4')
        self.assertEqual(Employee.objects.count(), 1)
        self.assertEqual(Assignment.objects.filter(is_active=True).count(), 1)
        self.assertEqual(MaintenanceRecord.objects.count(), 1)

        # Duplicate asset number and serial number must be rejected
        dup_asset = dict(payload, serial_number='DIFFERENT-SN')
        res_dup_asset = self.client.post('/api/systems/', dup_asset, format='json')
        self.assertEqual(res_dup_asset.status_code, status.HTTP_400_BAD_REQUEST)

        dup_serial = dict(payload, asset_number='AST-9999')
        res_dup_serial = self.client.post('/api/systems/', dup_serial, format='json')
        self.assertEqual(res_dup_serial.status_code, status.HTTP_400_BAD_REQUEST)

    def test_dashboard_filters_sorting_and_crud(self):
        self._authenticate_admin()

        # Create 3 systems across statuses & departments
        self.client.post(
            '/api/systems/',
            {
                'asset_number': 'AST-2001',
                'computer_name': 'FIN-LAP-01',
                'manufacturer': 'Dell',
                'model': 'Latitude 7440',
                'serial_number': 'SN-FIN-01',
                'processor': 'Intel Core i7',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro',
                'status': 'Assigned',
                'employee_id': 'EMP-101',
                'employee_name': 'Bob Smith',
                'employee_email': 'bob@company.local',
                'department': 'Finance',
                'designation': 'Financial Analyst',
                'purchase_date': str(date.today() - timedelta(days=300)),
                'warranty_expiry_date': str(date.today() + timedelta(days=30)),
            },
            format='json',
        )
        avail_res = self.client.post(
            '/api/systems/',
            {
                'asset_number': 'AST-2002',
                'computer_name': 'POOL-WS-01',
                'manufacturer': 'Lenovo',
                'model': 'ThinkPad X1',
                'serial_number': 'SN-POOL-01',
                'processor': 'Intel Core i5',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Ubuntu Linux',
                'operating_system_version': '24.04 LTS',
                'status': 'Available',
            },
            format='json',
        )
        self.assertEqual(avail_res.status_code, status.HTTP_201_CREATED)

        maint_res = self.client.post(
            '/api/systems/',
            {
                'asset_number': 'AST-2003',
                'computer_name': 'OPS-DESK-01',
                'manufacturer': 'HP',
                'model': 'EliteDesk 800',
                'serial_number': 'SN-OPS-01',
                'processor': 'AMD Ryzen 7',
                'ram': '32 GB',
                'storage_capacity': '1 TB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Enterprise',
                'status': 'Under Maintenance',
            },
            format='json',
        )
        self.assertEqual(maint_res.status_code, status.HTTP_201_CREATED)

        # Dashboard counts must reflect actual DB records
        dash = self.client.get('/api/dashboard/')
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertEqual(dash.data['total_systems'], 3)
        self.assertEqual(dash.data['assigned_systems'], 1)
        self.assertEqual(dash.data['available_systems'], 1)
        self.assertEqual(dash.data['maintenance_systems'], 1)
        self.assertEqual(len(dash.data['warranty_expiring_soon']), 1)

        # Filter by department & status & search
        fin_list = self.client.get('/api/systems/?department=Finance')
        self.assertEqual(fin_list.data['count'], 1)
        self.assertEqual(fin_list.data['results'][0]['computer_name'], 'FIN-LAP-01')

        search_list = self.client.get('/api/systems/?search=ThinkPad')
        self.assertEqual(search_list.data['count'], 1)

        # Update status via PATCH
        avail_id = avail_res.data['id']
        patch_res = self.client.patch(
            f'/api/systems/{avail_id}/',
            {'ram': '32 GB', 'status': 'Under Maintenance'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['ram'], '32 GB')

        # Delete system
        del_res = self.client.delete(f'/api/systems/{avail_id}/')
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(System.objects.count(), 2)

    def test_assignments_maintenance_and_reports(self):
        self._authenticate_admin()

        emp_res = self.client.post(
            '/api/employees/',
            {
                'employee_id': 'EMP-500',
                'name': 'Clara Diaz',
                'email': 'clara@company.local',
                'department': 'HR',
                'designation': 'HR Manager',
            },
            format='json',
        )
        self.assertEqual(emp_res.status_code, status.HTTP_201_CREATED)
        emp_pk = emp_res.data['id']

        sys_res = self.client.post(
            '/api/systems/',
            {
                'asset_number': 'AST-5001',
                'computer_name': 'HR-LAP-01',
                'manufacturer': 'Dell',
                'model': 'XPS 13',
                'serial_number': 'SN-HR-5001',
                'processor': 'Intel Core Ultra 7',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro',
                'status': 'Available',
            },
            format='json',
        )
        sys_pk = sys_res.data['id']

        # Assign via /api/assignments/
        assign_res = self.client.post(
            '/api/assignments/',
            {
                'system': sys_pk,
                'employee': emp_pk,
                'office_location': 'Building B - 2F',
                'remarks': 'New hire issue',
            },
            format='json',
        )
        self.assertEqual(assign_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(System.objects.get(pk=sys_pk).status, 'Assigned')

        # Return asset
        ret_res = self.client.post(
            f"/api/assignments/{assign_res.data['id']}/return_asset/",
            format='json',
        )
        self.assertEqual(ret_res.status_code, status.HTTP_200_OK)
        self.assertEqual(System.objects.get(pk=sys_pk).status, 'Available')

        # Log maintenance
        maint_res = self.client.post(
            '/api/maintenance/',
            {
                'system': sys_pk,
                'maintenance_type': 'Battery Replacement',
                'maintenance_date': '2026-03-01',
                'performed_by': 'IT Helpdesk',
                'cost': '145.50',
                'status': 'Completed',
                'notes': 'Replaced swollen battery',
            },
            format='json',
        )
        self.assertEqual(maint_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            str(System.objects.get(pk=sys_pk).last_maintenance_date),
            '2026-03-01',
        )

        # Reports endpoint
        rep_res = self.client.get('/api/reports/')
        self.assertEqual(rep_res.status_code, status.HTTP_200_OK)
        self.assertEqual(rep_res.data['maintenance_summary']['total_records'], 1)
        self.assertAlmostEqual(rep_res.data['maintenance_summary']['total_cost'], 145.5)
