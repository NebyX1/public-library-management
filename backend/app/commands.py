"""
CLI commands for Flask application.
Usage:
    flask create-admin <name> <email> <password> <is_super_admin>
    flask init-db
    flask seed-demo
    flask repair-alembic
"""
import os
from datetime import date, time, timedelta

import click
from flask.cli import with_appcontext

from .extensions import db


# create-admin

@click.command('create-admin')
@click.argument('name')
@click.argument('email')
@click.argument('password')
@click.argument('super_admin', default='false')
@with_appcontext
def create_admin(name: str, email: str, password: str, super_admin: str):
    """Create an admin user. SUPER_ADMIN: true or false."""
    from .models import User

    is_super = super_admin.strip().lower() in ('true', '1', 'yes')
    role = 'super_admin' if is_super else 'admin'

    existing = User.query.filter_by(email=email).first()
    if existing:
        click.echo(f'[!] User with email "{email}" already exists.')
        return

    user = User(name=name, email=email, role=role, is_active=True)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    click.echo(
        f'[+] {role} user "{name}" <{email}> created (id={user.id}).'
    )


# init-db

@click.command('init-db')
@with_appcontext
def init_db():
    """Create all database tables (development only)."""
    db.create_all()
    click.echo('[+] Database tables created.')


# seed-demo

@click.command('seed-demo')
@with_appcontext
def seed_demo():
    """Seed the database with demo data for the public library platform."""
    from .models import (
        Author,
        Book,
        BookCopy,
        Category,
        CulturalEvent,
        Location,
        Publisher,
        Reader,
        User,
    )

    # Admin user
    if not User.query.filter_by(email='admin@biblioteca.uy').first():
        admin = User(
            name='Admin Biblioteca',
            email='admin@biblioteca.uy',
            role='admin',
            is_active=True,
        )
        admin.set_password('Admin1234!')
        db.session.add(admin)
        click.echo('[+] Admin user created: admin@biblioteca.uy / Admin1234!')

    def get_or_create(model, defaults=None, **lookup):
        item = model.query.filter_by(**lookup).first()
        if item:
            return item, False
        params = {**lookup, **(defaults or {})}
        item = model(**params)
        db.session.add(item)
        db.session.flush()
        return item, True

    def env_float(key):
        value = os.environ.get(key)
        try:
            return float(value) if value else None
        except ValueError:
            return None

    main_location, _ = get_or_create(
        Location,
        name='Casa de la Cultura de Minas',
        defaults={
            'type': 'sede',
            'address': (
                os.environ.get('DEFAULT_LIBRARY_ADDRESS')
                or 'Dirección configurable en .env'
            ),
            'city': 'Minas',
            'department': 'Lavalleja',
            'latitude': env_float('DEFAULT_LIBRARY_LAT'),
            'longitude': env_float('DEFAULT_LIBRARY_LNG'),
            'hours': 'Lunes a viernes, horario a confirmar',
            'phone': os.environ.get('DEFAULT_LIBRARY_PHONE'),
            'email': (
                os.environ.get('DEFAULT_LIBRARY_EMAIL')
                or 'biblioteca@lavalleja.gub.uy'
            ),
            'description': (
                'Sede principal de la biblioteca pública en la Casa de '
                'la Cultura de Minas.'
            ),
        },
    )

    room_lit, _ = get_or_create(
        Location,
        name='Sala de lectura',
        defaults={'type': 'sala', 'parent_id': main_location.id},
    )
    room_child, _ = get_or_create(
        Location,
        name='Espacio infantil',
        defaults={'type': 'sala', 'parent_id': main_location.id},
    )
    shelf_local, _ = get_or_create(
        Location,
        name='Sector Patrimonio Local',
        defaults={'type': 'sector', 'parent_id': room_lit.id},
    )

    categories = {}
    category_names = [
        'Literatura', 'Historia', 'Infantil', 'Juvenil', 'Poesía', 'Ensayo',
        'Ciencias Sociales', 'Arte', 'Patrimonio Local', 'Educación',
    ]
    for name in category_names:
        category, _ = get_or_create(
            Category,
            name=name,
            defaults={
                'slug': name.lower().replace(' ', '-'),
                'description': f'Colección de {name.lower()}.',
            },
        )
        categories[name] = category

    authors = {}
    for name, country in (
        ('Juana de Ibarbourou', 'Uruguay'),
        ('José Enrique Rodó', 'Uruguay'),
        ('Eduardo Galeano', 'Uruguay'),
        ('María Elena Walsh', 'Argentina'),
        ('Idea Vilariño', 'Uruguay'),
    ):
        author, _ = get_or_create(
            Author,
            name=name,
            defaults={'country': country},
        )
        authors[name] = author

    publishers = {}
    for name in (
        'Biblioteca Nacional',
        'Ediciones de la Banda Oriental',
        'Alfaguara',
        'Editorial Municipal',
    ):
        publisher, _ = get_or_create(
            Publisher,
            name=name,
            defaults={'country': 'Uruguay'},
        )
        publishers[name] = publisher

    sample_books = [
        {
            'title': 'Raíz salvaje',
            'authors': ['Juana de Ibarbourou'],
            'category': 'Poesía',
            'publisher': 'Biblioteca Nacional',
            'year': 1922,
            'description': (
                'Poesía uruguaya para descubrir voces fundamentales de '
                'la literatura nacional.'
            ),
            'copies': [
                (
                    'CCM-POE-001', 'INV-POE-001', room_lit,
                    'Poesía', 'A', '1', 'disponible',
                ),
                (
                    'CCM-POE-002', 'INV-POE-002', room_lit,
                    'Poesía', 'A', '2', 'prestado',
                ),
            ],
        },
        {
            'title': 'Ariel',
            'authors': ['José Enrique Rodó'],
            'category': 'Ensayo',
            'publisher': 'Ediciones de la Banda Oriental',
            'year': 1900,
            'description': (
                'Ensayo clásico del pensamiento latinoamericano '
                'disponible para consulta y préstamo.'
            ),
            'copies': [
                (
                    'CCM-ENS-001', 'INV-ENS-001', room_lit,
                    'Ensayo', 'B', '1', 'disponible',
                ),
            ],
        },
        {
            'title': 'Las venas abiertas de América Latina',
            'authors': ['Eduardo Galeano'],
            'category': 'Ciencias Sociales',
            'publisher': 'Alfaguara',
            'year': 1971,
            'description': (
                'Lectura de referencia para conversar sobre historia, '
                'territorio y ciudadanía.'
            ),
            'copies': [
                (
                    'CCM-CSO-001', 'INV-CSO-001', room_lit,
                    'Sociales', 'C', '1', 'disponible',
                ),
            ],
        },
        {
            'title': 'Cuentopos de Gulubú',
            'authors': ['María Elena Walsh'],
            'category': 'Infantil',
            'publisher': 'Alfaguara',
            'year': 1966,
            'description': (
                'Relatos para niñas y niños, ideales para lectura '
                'compartida en familia.'
            ),
            'copies': [
                (
                    'CCM-INF-001', 'INV-INF-001', room_child,
                    'Infantil', 'I', '1', 'disponible',
                ),
            ],
        },
        {
            'title': 'Memorias de Minas y Lavalleja',
            'authors': ['Idea Vilariño'],
            'category': 'Patrimonio Local',
            'publisher': 'Editorial Municipal',
            'year': 2024,
            'description': (
                'Material inicial de ejemplo para la colección de '
                'memoria local y patrimonio cultural.'
            ),
            'copies': [
                (
                    'CCM-PAT-001', 'INV-PAT-001', shelf_local,
                    'Patrimonio', 'L', '1', 'consulta_sala',
                ),
            ],
        },
    ]

    added_books = 0
    for item in sample_books:
        book = Book.query.filter_by(title=item['title']).first()
        if not book:
            book = Book(
                title=item['title'],
                publication_year=item['year'],
                language='Español',
                category=categories[item['category']],
                publisher=publishers[item['publisher']],
                description=item['description'],
                keywords=(
                    f"{item['category']}, Minas, Lavalleja, "
                    'biblioteca pública'
                ),
                is_public=True,
            )
            book.authors = [authors[name] for name in item['authors']]
            db.session.add(book)
            db.session.flush()
            added_books += 1
        for (
            internal_id,
            inventory_code,
            location,
            sector,
            shelf,
            level,
            status,
        ) in item['copies']:
            if not BookCopy.query.filter_by(internal_id=internal_id).first():
                db.session.add(BookCopy(
                    internal_id=internal_id,
                    inventory_code=inventory_code,
                    book_id=book.id,
                    location_id=location.id,
                    physical_state='bueno',
                    availability_status=status,
                    site='Casa de la Cultura',
                    room=location.name,
                    sector=sector,
                    shelf=f'Estantería {shelf}',
                    notes=f'Nivel {level}',
                    acquired_at=date.today(),
                    source='Seed inicial',
                ))

    if not Reader.query.filter_by(document='00000000').first():
        db.session.add(Reader(
            first_name='Lectora',
            last_name='Demo',
            document='00000000',
            email='lectora.demo@example.com',
            phone='099 000 000',
            locality='Minas',
            status='activo',
        ))

    events = [
        (
            'Club de lectura: voces uruguayas',
            'Encuentro abierto para compartir lecturas nacionales.',
            7,
            time(18, 0),
            'club_lectura',
            'adultos',
        ),
        (
            'Taller infantil de cuentos',
            'Actividad para niñas y niños con lectura y creación.',
            12,
            time(16, 0),
            'taller',
            'ninos',
        ),
        (
            'Patrimonio local y memoria de Minas',
            'Charla sobre archivos, relatos barriales y memoria cultural.',
            20,
            time(19, 0),
            'charla',
            'todos',
        ),
    ]
    for title, description, days, event_time, event_type, audience in events:
        if not CulturalEvent.query.filter_by(title=title).first():
            db.session.add(CulturalEvent(
                title=title,
                description=description,
                date=date.today() + timedelta(days=days),
                time=event_time,
                location_id=main_location.id,
                audience=audience,
                event_type=event_type,
                capacity=40,
                requires_registration=event_type == 'taller',
                is_published=True,
            ))

    db.session.commit()
    click.echo(f'[+] Seed completed. {added_books} books added or verified.')


# repair-alembic

@click.command('repair-alembic')
@with_appcontext
def repair_alembic():
    """Stamp alembic_version to head (use when migrations are out of sync)."""
    from flask_migrate import stamp
    stamp()
    click.echo('[+] Alembic stamped to head.')
