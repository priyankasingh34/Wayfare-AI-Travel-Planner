"""
Import datasets/google_hotel_data_clean_v2.csv into the Hotel table.

Usage:
    python manage.py import_hotels
    python manage.py import_hotels --file /path/to/google_hotel_data_clean_v2.csv
"""
import csv
from django.conf import settings
from django.core.management.base import BaseCommand

from planner.models import Hotel

FEATURE_COLUMNS = [f'Feature_{i}' for i in range(1, 10)]


def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def clean_feature(value):
    value = (value or '').strip()
    if not value or value == '0':
        return ''
    return value


class Command(BaseCommand):
    help = 'Imports google_hotel_data_clean_v2.csv from the datasets/ folder into the Hotel table.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--file',
            type=str,
            default=None,
            help='Path to google_hotel_data_clean_v2.csv (defaults to <project_root>/datasets/...)',
        )
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Delete all existing Hotel rows before importing.',
        )

    def handle(self, *args, **options):
        csv_path = options['file'] or (settings.DATASETS_DIR / 'google_hotel_data_clean_v2.csv')

        try:
            f = open(csv_path, newline='', encoding='utf-8-sig')
        except FileNotFoundError:
            self.stderr.write(self.style.ERROR(f'Could not find hotel CSV at: {csv_path}'))
            return

        if options['flush']:
            deleted, _ = Hotel.objects.all().delete()
            self.stdout.write(self.style.WARNING(f'Flushed {deleted} existing hotel rows.'))

        created = 0
        with f:
            reader = csv.DictReader(f)
            batch = []
            for row in reader:
                raw_features = [clean_feature(row.get(col)) for col in FEATURE_COLUMNS]
                raw_features = [feat for feat in raw_features if feat]

                property_type = raw_features[0] if raw_features else ''
                # Positive amenities: every feature after the first that
                # isn't a negated capability (e.g. "No air conditioning").
                amenities = [
                    feat for feat in raw_features[1:]
                    if not feat.lower().startswith('no ')
                ]

                batch.append(
                    Hotel(
                        hotel_name=(row.get('Hotel_Name') or '').strip(),
                        rating=to_float(row.get('Hotel_Rating')),
                        city=(row.get('City') or '').strip().lower(),
                        price=to_float(row.get('Hotel_Price')),
                        property_type=property_type,
                        amenities=', '.join(amenities),
                        features_raw=', '.join(raw_features),
                    )
                )

            Hotel.objects.bulk_create(batch, batch_size=500)
            created = len(batch)

        total = Hotel.objects.count()
        self.stdout.write(
            self.style.SUCCESS(f'Hotels import complete: {created} rows inserted, {total} total in DB.')
        )
        self.stdout.write(
            self.style.WARNING(
                'Tip: re-run "python manage.py import_destinations" now so estimated_budget '
                'can be backfilled using these hotel prices.'
            )
        )
