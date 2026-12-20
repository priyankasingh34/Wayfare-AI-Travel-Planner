"""
Convenience command that imports hotels first (so their prices exist),
then destinations (so estimated_budget can be derived from those prices).

Usage:
    python manage.py import_all
"""
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Runs import_hotels then import_destinations in the correct order.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Delete existing Hotel rows before importing.',
        )

    def handle(self, *args, **options):
        self.stdout.write('Step 1/2: importing hotels...')
        call_command('import_hotels', flush=options['flush'])

        self.stdout.write('Step 2/2: importing destinations (with derived budgets)...')
        call_command('import_destinations')

        self.stdout.write(self.style.SUCCESS('All datasets imported successfully.'))
