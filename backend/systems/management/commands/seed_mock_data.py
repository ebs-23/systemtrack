from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from assignments.models import Assignment
from employees.models import Employee
from maintenance.models import MaintenanceRecord
from systems.models import System


class Command(BaseCommand):
    help = 'Seed realistic mock employees, systems, assignments, and maintenance records.'

    @transaction.atomic
    def handle(self, *args, **options):
        today = timezone.localdate()

        employees_data = [
            {
                'employee_id': 'EMP-1001',
                'name': 'Priya Nair',
                'email': 'priya.nair@company.local',
                'department': 'Engineering',
                'designation': 'Staff Backend Engineer',
            },
            {
                'employee_id': 'EMP-1002',
                'name': 'Marcus Vance',
                'email': 'marcus.vance@company.local',
                'department': 'Engineering',
                'designation': 'Frontend Tech Lead',
            },
            {
                'employee_id': 'EMP-1003',
                'name': 'Elena Rostova',
                'email': 'elena.rostova@company.local',
                'department': 'Design',
                'designation': 'Principal Product Designer',
            },
            {
                'employee_id': 'EMP-1004',
                'name': 'David Chen',
                'email': 'david.chen@company.local',
                'department': 'Finance',
                'designation': 'Senior Financial Controller',
            },
            {
                'employee_id': 'EMP-1005',
                'name': 'Sophia Patel',
                'email': 'sophia.patel@company.local',
                'department': 'Human Resources',
                'designation': 'People Operations Manager',
            },
            {
                'employee_id': 'EMP-1006',
                'name': 'Liam O\'Connor',
                'email': 'liam.oconnor@company.local',
                'department': 'Operations',
                'designation': 'Site Reliability Engineer',
            },
            {
                'employee_id': 'EMP-1007',
                'name': 'Aisha Khan',
                'email': 'aisha.khan@company.local',
                'department': 'Engineering',
                'designation': 'QA Automation Lead',
            },
            {
                'employee_id': 'EMP-1008',
                'name': 'Noah Brooks',
                'email': 'noah.brooks@company.local',
                'department': 'Finance',
                'designation': 'Payroll Specialist',
            },
        ]

        employee_map = {}
        created_employees = 0
        for emp_item in employees_data:
            emp, created = Employee.objects.get_or_create(
                employee_id=emp_item['employee_id'],
                defaults=emp_item,
            )
            employee_map[emp.employee_id] = emp
            if created:
                created_employees += 1

        systems_data = [
            {
                'asset_number': 'AST-2026-101',
                'computer_name': 'ENG-MBP-101',
                'manufacturer': 'Apple',
                'model': 'MacBook Pro 16',
                'serial_number': 'C02XK901MD6R',
                'processor': 'Apple M3 Pro (12-Core)',
                'ram': '36 GB',
                'storage_capacity': '1 TB SSD',
                'operating_system': 'macOS',
                'operating_system_version': 'Sequoia 15.2',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=240),
                'warranty_expiry_date': today + timedelta(days=855),
                'last_maintenance_date': today - timedelta(days=45),
                'employee_id': 'EMP-1001',
                'assigned_date': today - timedelta(days=230),
                'office_location': 'HQ Floor 4 - Desk 4A',
                'remarks': 'Primary engineering workstation + 27-inch USB-C monitor',
            },
            {
                'asset_number': 'AST-2026-102',
                'computer_name': 'ENG-UBU-102',
                'manufacturer': 'Lenovo',
                'model': 'ThinkPad P1 Gen 6',
                'serial_number': 'PF49X812LEN',
                'processor': 'Intel Core i9-13900H',
                'ram': '64 GB',
                'storage_capacity': '2 TB NVMe SSD',
                'operating_system': 'Ubuntu Linux',
                'operating_system_version': '24.04 LTS',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=360),
                'warranty_expiry_date': today + timedelta(days=35),
                'last_maintenance_date': today - timedelta(days=20),
                'employee_id': 'EMP-1002',
                'assigned_date': today - timedelta(days=350),
                'office_location': 'HQ Floor 4 - Desk 4C',
                'remarks': 'Docker/Kubernetes local build node',
            },
            {
                'asset_number': 'AST-2026-103',
                'computer_name': 'DES-MAC-103',
                'manufacturer': 'Apple',
                'model': 'Mac Studio M2 Max',
                'serial_number': 'G89M2MAX031',
                'processor': 'Apple M2 Max',
                'ram': '64 GB',
                'storage_capacity': '2 TB SSD',
                'operating_system': 'macOS',
                'operating_system_version': 'Sonoma 14.7',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=410),
                'warranty_expiry_date': today + timedelta(days=685),
                'last_maintenance_date': today - timedelta(days=90),
                'employee_id': 'EMP-1003',
                'assigned_date': today - timedelta(days=400),
                'office_location': 'Design Studio - Bay 2',
                'remarks': 'Paired with Apple Studio Display',
            },
            {
                'asset_number': 'AST-2026-104',
                'computer_name': 'FIN-WIN-104',
                'manufacturer': 'Dell',
                'model': 'Latitude 7440',
                'serial_number': 'DL7440FIN04',
                'processor': 'Intel Core i7-1365U',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro 24H2',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=330),
                'warranty_expiry_date': today + timedelta(days=28),
                'last_maintenance_date': today - timedelta(days=60),
                'employee_id': 'EMP-1004',
                'assigned_date': today - timedelta(days=320),
                'office_location': 'HQ Floor 2 - Finance Wing',
                'remarks': 'BitLocker encrypted + hardware security key',
            },
            {
                'asset_number': 'AST-2026-105',
                'computer_name': 'HR-WIN-105',
                'manufacturer': 'HP',
                'model': 'EliteBook 840 G10',
                'serial_number': '5CG3218HR05',
                'processor': 'Intel Core i5-1345U',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro 23H2',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=190),
                'warranty_expiry_date': today + timedelta(days=905),
                'last_maintenance_date': today - timedelta(days=30),
                'employee_id': 'EMP-1005',
                'assigned_date': today - timedelta(days=185),
                'office_location': 'HQ Floor 1 - HR Suite',
                'remarks': 'Includes privacy screen filter',
            },
            {
                'asset_number': 'AST-2026-106',
                'computer_name': 'OPS-LNX-106',
                'manufacturer': 'Dell',
                'model': 'Precision 5680',
                'serial_number': 'DL5680OPS06',
                'processor': 'Intel Core i9-13900H',
                'ram': '32 GB',
                'storage_capacity': '1 TB NVMe SSD',
                'operating_system': 'Ubuntu Linux',
                'operating_system_version': '24.04 LTS',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=150),
                'warranty_expiry_date': today + timedelta(days=945),
                'last_maintenance_date': today - timedelta(days=15),
                'employee_id': 'EMP-1006',
                'assigned_date': today - timedelta(days=145),
                'office_location': 'NOC Operations Center',
                'remarks': 'On-call incident response laptop',
            },
            {
                'asset_number': 'AST-2026-107',
                'computer_name': 'QA-WIN-107',
                'manufacturer': 'Lenovo',
                'model': 'ThinkPad T14 Gen 4',
                'serial_number': 'PF4T14QA07',
                'processor': 'AMD Ryzen 7 PRO 7840U',
                'ram': '32 GB',
                'storage_capacity': '1 TB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Enterprise',
                'status': System.STATUS_ASSIGNED,
                'purchase_date': today - timedelta(days=275),
                'warranty_expiry_date': today + timedelta(days=480),
                'last_maintenance_date': today - timedelta(days=50),
                'employee_id': 'EMP-1007',
                'assigned_date': today - timedelta(days=270),
                'office_location': 'HQ Floor 4 - QA Lab',
                'remarks': 'Browser & mobile test rig',
            },
            {
                'asset_number': 'AST-2026-108',
                'computer_name': 'POOL-DELL-108',
                'manufacturer': 'Dell',
                'model': 'XPS 13 9340',
                'serial_number': 'DL9340POOL08',
                'processor': 'Intel Core Ultra 7 155H',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro 24H2',
                'status': System.STATUS_AVAILABLE,
                'purchase_date': today - timedelta(days=60),
                'warranty_expiry_date': today + timedelta(days=1035),
                'last_maintenance_date': today - timedelta(days=10),
                'employee_id': None,
                'assigned_date': None,
                'office_location': 'IT Asset Vault - Shelf B2',
                'remarks': 'Clean corporate image ready for onboarding',
            },
            {
                'asset_number': 'AST-2026-109',
                'computer_name': 'POOL-MBP-109',
                'manufacturer': 'Apple',
                'model': 'MacBook Air 15',
                'serial_number': 'C02MBA1509',
                'processor': 'Apple M3 (8-Core)',
                'ram': '24 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'macOS',
                'operating_system_version': 'Sequoia 15.1',
                'status': System.STATUS_AVAILABLE,
                'purchase_date': today - timedelta(days=45),
                'warranty_expiry_date': today + timedelta(days=1050),
                'last_maintenance_date': today - timedelta(days=5),
                'employee_id': None,
                'assigned_date': None,
                'office_location': 'IT Asset Vault - Shelf A1',
                'remarks': 'Spare loaner laptop',
            },
            {
                'asset_number': 'AST-2026-110',
                'computer_name': 'POOL-UBU-110',
                'manufacturer': 'Lenovo',
                'model': 'ThinkPad X1 Carbon Gen 12',
                'serial_number': 'PFX1C12110',
                'processor': 'Intel Core Ultra 7 165U',
                'ram': '32 GB',
                'storage_capacity': '1 TB NVMe SSD',
                'operating_system': 'Ubuntu Linux',
                'operating_system_version': '24.04 LTS',
                'status': System.STATUS_AVAILABLE,
                'purchase_date': today - timedelta(days=90),
                'warranty_expiry_date': today + timedelta(days=1005),
                'last_maintenance_date': today - timedelta(days=12),
                'employee_id': None,
                'assigned_date': None,
                'office_location': 'IT Asset Vault - Shelf B4',
                'remarks': 'Pre-imaged for engineering new hires',
            },
            {
                'asset_number': 'AST-2026-111',
                'computer_name': 'FIN-HP-111',
                'manufacturer': 'HP',
                'model': 'ProBook 450 G9',
                'serial_number': '5CG210FIN11',
                'processor': 'Intel Core i5-1235U',
                'ram': '16 GB',
                'storage_capacity': '512 GB SSD',
                'operating_system': 'Windows',
                'operating_system_version': '11 Pro 23H2',
                'status': System.STATUS_MAINTENANCE,
                'purchase_date': today - timedelta(days=1120),
                'warranty_expiry_date': today - timedelta(days=25),
                'last_maintenance_date': today - timedelta(days=2),
                'employee_id': None,
                'assigned_date': None,
                'office_location': 'IT Repair Bench #1',
                'remarks': 'Awaiting battery & fan replacement',
            },
            {
                'asset_number': 'AST-2026-112',
                'computer_name': 'ENG-DELL-112',
                'manufacturer': 'Dell',
                'model': 'OptiPlex 7010 Tower',
                'serial_number': 'DL7010TWR12',
                'processor': 'Intel Core i7-13700',
                'ram': '32 GB',
                'storage_capacity': '1 TB NVMe SSD',
                'operating_system': 'Ubuntu Linux',
                'operating_system_version': '22.04 LTS',
                'status': System.STATUS_MAINTENANCE,
                'purchase_date': today - timedelta(days=700),
                'warranty_expiry_date': today + timedelta(days=48),
                'last_maintenance_date': today - timedelta(days=1),
                'employee_id': None,
                'assigned_date': None,
                'office_location': 'IT Repair Bench #2',
                'remarks': 'RAM diagnostic & NVMe firmware update in progress',
            },
        ]

        created_systems = 0
        system_map = {}
        for item in systems_data:
            existing = System.objects.filter(asset_number=item['asset_number']).first()
            if existing:
                system_map[item['asset_number']] = existing
                continue

            emp_id = item.pop('employee_id')
            assigned_date = item.pop('assigned_date')
            office_location = item.pop('office_location')
            remarks = item.pop('remarks')

            system = System.objects.create(**item)
            system_map[system.asset_number] = system
            created_systems += 1

            employee = employee_map.get(emp_id) if emp_id else None
            Assignment.objects.create(
                system=system,
                employee=employee,
                assigned_date=assigned_date,
                office_location=office_location,
                remarks=remarks,
                is_active=True,
            )

        # Add a historical returned assignment for realism if not already present
        pool_sys = system_map.get('AST-2026-108')
        noah = employee_map.get('EMP-1008')
        if pool_sys and noah and not Assignment.objects.filter(
            system=pool_sys, employee=noah, is_active=False
        ).exists():
            Assignment.objects.create(
                system=pool_sys,
                employee=noah,
                assigned_date=today - timedelta(days=55),
                returned_date=today - timedelta(days=14),
                office_location='HQ Floor 2 - Desk 2B',
                remarks='Temporary loaner returned after workstation upgrade',
                is_active=False,
            )

        maintenance_seed = [
            {
                'asset_number': 'AST-2026-101',
                'maintenance_type': 'OS & Security Patching',
                'maintenance_date': today - timedelta(days=45),
                'performed_by': 'IT Security Team',
                'cost': Decimal('0.00'),
                'status': MaintenanceRecord.STATUS_COMPLETED,
                'notes': 'macOS Sequoia 15.2 & FileVault compliance check.',
            },
            {
                'asset_number': 'AST-2026-102',
                'maintenance_type': 'Thermal Paste & Dust Cleaning',
                'maintenance_date': today - timedelta(days=20),
                'performed_by': 'Rohan Kulkarni (IT)',
                'cost': Decimal('45.00'),
                'status': MaintenanceRecord.STATUS_COMPLETED,
                'notes': 'Cleaned cooling fans and verified CPU temperatures under load.',
            },
            {
                'asset_number': 'AST-2026-111',
                'maintenance_type': 'Battery & Cooling Fan Replacement',
                'maintenance_date': today - timedelta(days=2),
                'performed_by': 'HP Authorized Service',
                'cost': Decimal('189.99'),
                'status': MaintenanceRecord.STATUS_IN_PROGRESS,
                'notes': 'Swollen battery removed; replacement cell & fan assembly ordered.',
            },
            {
                'asset_number': 'AST-2026-112',
                'maintenance_type': 'Hardware Diagnostics & BIOS Update',
                'maintenance_date': today - timedelta(days=1),
                'performed_by': 'Rohan Kulkarni (IT)',
                'cost': Decimal('60.00'),
                'status': MaintenanceRecord.STATUS_IN_PROGRESS,
                'notes': 'Running extended memtest86 and updating Dell BIOS.',
            },
            {
                'asset_number': 'AST-2026-104',
                'maintenance_type': 'Quarterly Preventive Inspection',
                'maintenance_date': today + timedelta(days=10),
                'performed_by': 'IT Helpdesk',
                'cost': Decimal('25.00'),
                'status': MaintenanceRecord.STATUS_SCHEDULED,
                'notes': 'Scheduled before warranty renewal review.',
            },
        ]

        created_maint = 0
        for m in maintenance_seed:
            sys_obj = system_map.get(m['asset_number'])
            if not sys_obj:
                continue
            exists = MaintenanceRecord.objects.filter(
                system=sys_obj,
                maintenance_type=m['maintenance_type'],
                maintenance_date=m['maintenance_date'],
            ).exists()
            if not exists:
                MaintenanceRecord.objects.create(
                    system=sys_obj,
                    maintenance_type=m['maintenance_type'],
                    maintenance_date=m['maintenance_date'],
                    purchase_date=sys_obj.purchase_date,
                    warranty_expiry_date=sys_obj.warranty_expiry_date,
                    performed_by=m['performed_by'],
                    cost=m['cost'],
                    status=m['status'],
                    notes=m['notes'],
                )
                created_maint += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Seed complete: +{created_employees} employees, '
                f'+{created_systems} systems, +{created_maint} maintenance records.'
            )
        )
