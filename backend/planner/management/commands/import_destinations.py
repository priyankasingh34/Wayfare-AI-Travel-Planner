"""
Import datasets/destinations.csv into the Destination table.

Usage:
    python manage.py import_destinations
    python manage.py import_destinations --file /path/to/destinations.csv
"""
import csv
from django.conf import settings
from django.core.management.base import BaseCommand
from django.db.models import Avg

from planner.models import Destination, Hotel


def to_int(value, default=0):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


class Command(BaseCommand):
    help = 'Imports destinations.csv from the datasets/ folder into the Destination table.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--file',
            type=str,
            default=None,
            help='Path to destinations.csv (defaults to <project_root>/datasets/destinations.csv)',
        )

    def handle(self, *args, **options):
        csv_path = options['file'] or (settings.DATASETS_DIR / 'destinations.csv')

        try:
            f = open(csv_path, newline='', encoding='utf-8-sig')
        except FileNotFoundError:
            self.stderr.write(self.style.ERROR(f'Could not find destinations.csv at: {csv_path}'))
            return

        # Real hotel city names, used to derive an estimated budget per
        # destination purely from the actual hotel dataset (see model docstring).
        hotel_cities = list(
            Hotel.objects.values_list('city', flat=True).distinct()
        )

        created, updated = 0, 0
        with f:
            reader = csv.DictReader(f)
            for row in reader:
                source_id = to_int(row.get('ID'))
                state = (row.get('State') or '').strip()
                district = (row.get('District') or '').strip()

                estimated_budget = self._estimate_budget(state, district, hotel_cities)

                defaults = {
                    'state': state,
                    'district': district,
                    'region': (row.get('Region') or '').strip(),
                    'latitude': to_float(row.get('Latitude')),
                    'longitude': to_float(row.get('Longitude')),
                    'popularity_score': to_int(row.get('Popularity Score')),
                    'accessibility': (row.get('Accessibility') or '').strip(),
                    'trip_types': (row.get('Trip Types') or '').strip(),
                    'primary_attractions': (row.get('Primary Attractions') or '').strip(),
                    'activities': (row.get('Activities') or '').strip(),
                    'hidden_gems': (row.get('Hidden Gems') or '').strip(),
                    'best_seasons': (row.get('Best Seasons') or '').strip(),
                    'avoid_seasons': (row.get('Avoid Seasons') or '').strip(),
                    'peak_tourist_season': (row.get('Peak Tourist Season') or '').strip(),
                    'off_season': (row.get('Off Season') or '').strip(),
                    'nearest_airport': (row.get('Nearest Airport') or '').strip(),
                    'nearest_railway': (row.get('Nearest Railway') or '').strip(),
                    'road_connectivity': (row.get('Road Connectivity') or '').strip(),
                    'estimated_budget': estimated_budget,
                }

                obj, was_created = Destination.objects.update_or_create(
                    source_id=source_id, defaults=defaults
                )
                created += int(was_created)
                updated += int(not was_created)

        total = Destination.objects.count()
        self.stdout.write(
            self.style.SUCCESS(
                f'Destinations import complete: {created} created, {updated} updated, {total} total in DB.'
            )
        )
        if not hotel_cities:
            self.stdout.write(
                self.style.WARNING(
                    'No hotels found yet, so estimated_budget could not be computed for any '
                    'destination. Run "python manage.py import_hotels" first, then re-run this '
                    'command to backfill estimated_budget.'
                )
            )

    def _estimate_budget(self, state, district, hotel_cities):
        """
        Derive a budget estimate for a destination from real hotel prices.

        Looks for hotel city names that appear as a substring of this
        destination's "state district" text (case-insensitive) and returns
        the average nightly price across matching hotels. Returns None when
        no match is found - the field is left null rather than guessed.
        """
        if not hotel_cities:
            return None

        haystack = f'{state} {district}'.lower()
        matched = [city for city in hotel_cities if city and city.lower() in haystack]
        if not matched:
            return None

        avg_price = Hotel.objects.filter(city__in=matched).aggregate(avg=Avg('price'))['avg']
        return round(avg_price) if avg_price else None
