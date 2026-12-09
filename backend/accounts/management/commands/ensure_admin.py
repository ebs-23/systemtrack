import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Create or update the initial administrator account from environment variables.'

    def handle(self, *args, **options):
        User = get_user_model()
        username = os.environ.get('DEFAULT_ADMIN_USERNAME', 'admin')
        email = os.environ.get('DEFAULT_ADMIN_EMAIL', 'admin@company.local')
        password = os.environ.get('DEFAULT_ADMIN_PASSWORD', 'Admin@Inventory2026!')

        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                'email': email,
                'first_name': 'IT',
                'last_name': 'Administrator',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created administrator "{username}".'))
        else:
            if not user.is_staff or not user.is_superuser:
                user.is_staff = True
                user.is_superuser = True
                user.save(update_fields=['is_staff', 'is_superuser'])
            self.stdout.write(self.style.WARNING(f'Administrator "{username}" already exists.'))
