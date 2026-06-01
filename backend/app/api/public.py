from __future__ import annotations

from datetime import datetime

from flask import request
from sqlalchemy import or_

from . import api_bp
from .helpers import (
    api_error,
    api_response,
    clean_email,
    get_json,
    paginate,
    parse_date,
    sanitize,
)
from ..extensions import db, limiter
from ..models import (
    Author,
    Book,
    BookCopy,
    Category,
    CulturalEvent,
    Location,
    Loan,
    Reader,
    Reservation,
)


def _book_query():
    query = Book.query.filter(Book.is_public.is_(True))
    search = (request.args.get('q') or request.args.get('search') or '').strip()
    if search:
        like = f'%{search}%'
        query = (
            query.outerjoin(Book.authors)
            .outerjoin(Book.category)
            .outerjoin(Book.publisher)
            .filter(
                or_(
                    Book.title.ilike(like),
                    Book.subtitle.ilike(like),
                    Book.isbn.ilike(like),
                    Book.keywords.ilike(like),
                    Book.description.ilike(like),
                    Author.name.ilike(like),
                    Category.name.ilike(like),
                )
            )
            .distinct()
        )

    category = request.args.get('category')
    if category:
        if category.isdigit():
            query = query.filter(Book.category_id == int(category))
        else:
            query = query.join(Book.category).filter(Category.slug == category)

    author = request.args.get('author')
    if author:
        if author.isdigit():
            query = query.filter(Book.authors.any(Author.id == int(author)))
        else:
            query = query.filter(Book.authors.any(Author.name.ilike(f'%{author}%')))

    language = request.args.get('language')
    if language:
        query = query.filter(Book.language.ilike(f'%{language}%'))

    year = request.args.get('year', type=int)
    if year:
        query = query.filter(Book.publication_year == year)

    location_id = request.args.get('location_id', type=int)
    if location_id:
        query = query.filter(Book.copies.any(BookCopy.location_id == location_id))

    availability = request.args.get('availability')
    if availability == 'available':
        query = query.filter(Book.copies.any(BookCopy.availability_status == 'disponible'))
    elif availability == 'unavailable':
        query = query.filter(~Book.copies.any(BookCopy.availability_status == 'disponible'))

    order = request.args.get('order', 'title')
    if order == 'year':
        query = query.order_by(Book.publication_year.desc(), Book.title.asc())
    elif order == 'newest':
        query = query.order_by(Book.created_at.desc())
    elif order == 'author':
        query = query.outerjoin(Book.authors).order_by(Author.name.asc(), Book.title.asc()).distinct()
    else:
        query = query.order_by(Book.title.asc())
    return query


def _reader_from_payload(body: dict) -> tuple[Reader | None, tuple | None]:
    reader_payload = body.get('reader') if isinstance(body.get('reader'), dict) else body
    first_name = sanitize(reader_payload.get('first_name') or reader_payload.get('nombre'), 100)
    last_name = sanitize(reader_payload.get('last_name') or reader_payload.get('apellido'), 100)
    document = sanitize(reader_payload.get('document') or reader_payload.get('documento'), 40)
    email, email_error = clean_email(reader_payload.get('email'))
    if email_error:
        return None, email_error
    if not first_name or not last_name or not document:
        return None, api_error('Nombre, apellido y documento son obligatorios.', 400)

    reader = Reader.query.filter_by(document=document).first()
    if not reader:
        reader = Reader(
            first_name=first_name,
            last_name=last_name,
            document=document,
            email=email,
            phone=sanitize(reader_payload.get('phone') or reader_payload.get('telefono'), 80),
            address=sanitize(reader_payload.get('address') or reader_payload.get('direccion'), 240),
            locality=sanitize(reader_payload.get('locality') or reader_payload.get('localidad'), 120),
            birth_date=parse_date(reader_payload.get('birth_date')),
            status='activo',
        )
        db.session.add(reader)
        db.session.flush()
    elif reader.status != 'activo':
        return None, api_error('El lector no está habilitado para solicitar préstamos.', 403)
    else:
        reader.email = email
        reader.phone = sanitize(reader_payload.get('phone') or reader_payload.get('telefono'), 80) or reader.phone
    return reader, None


def _available_copy(book_id: int | None = None, copy_id: int | None = None) -> BookCopy | None:
    query = BookCopy.query.filter_by(availability_status='disponible')
    if copy_id:
        query = query.filter_by(id=copy_id)
    if book_id:
        query = query.filter_by(book_id=book_id)
    return query.order_by(BookCopy.id.asc()).first()


@api_bp.route('/public/books', methods=['GET'], strict_slashes=False)
def public_books():
    result = paginate(_book_query(), lambda book: book.to_dict(include_copies=False), default_per_page=12)
    return api_response(result)


@api_bp.route('/public/books/search', methods=['GET'], strict_slashes=False)
def public_books_search():
    return public_books()


@api_bp.route('/public/books/<int:book_id>', methods=['GET'], strict_slashes=False)
def public_book_detail(book_id: int):
    book = Book.query.filter_by(id=book_id, is_public=True).first()
    if not book:
        return api_error('Libro no encontrado.', 404)
    related = []
    if book.category_id:
        related = (
            Book.query.filter(Book.id != book.id, Book.category_id == book.category_id, Book.is_public.is_(True))
            .order_by(Book.title.asc())
            .limit(4)
            .all()
        )
    return api_response({
        'book': book.to_dict(include_copies=True),
        'related_books': [item.to_dict() for item in related],
    })


@api_bp.route('/public/categories', methods=['GET'], strict_slashes=False)
def public_categories():
    categories = Category.query.order_by(Category.name.asc()).all()
    return api_response({'items': [category.to_dict(include_count=True) for category in categories]})


@api_bp.route('/public/authors', methods=['GET'], strict_slashes=False)
def public_authors():
    authors = Author.query.order_by(Author.name.asc()).all()
    return api_response({'items': [author.to_dict(include_count=True) for author in authors]})


@api_bp.route('/public/locations', methods=['GET'], strict_slashes=False)
def public_locations():
    locations = Location.query.filter_by(is_active=True).order_by(Location.name.asc()).all()
    return api_response({'items': [location.to_dict(include_counts=True) for location in locations]})


@api_bp.route('/public/events', methods=['GET'], strict_slashes=False)
def public_events():
    query = CulturalEvent.query.filter_by(is_published=True)
    audience = request.args.get('audience')
    event_type = request.args.get('type')
    if audience:
        query = query.filter_by(audience=audience)
    if event_type:
        query = query.filter_by(event_type=event_type)
    upcoming = request.args.get('upcoming')
    if upcoming == 'true':
        query = query.filter(CulturalEvent.date >= datetime.utcnow().date())
    query = query.order_by(CulturalEvent.date.asc(), CulturalEvent.time.asc())
    return api_response(paginate(query, lambda event: event.to_dict(), default_per_page=12))


@api_bp.route('/public/events/<int:event_id>', methods=['GET'], strict_slashes=False)
def public_event_detail(event_id: int):
    event = CulturalEvent.query.filter_by(id=event_id, is_published=True).first()
    if not event:
        return api_error('Actividad no encontrada.', 404)
    return api_response({'event': event.to_dict()})


@api_bp.route('/public/reservations', methods=['POST'], strict_slashes=False)
@limiter.limit('20 per hour')
def create_public_reservation():
    body = get_json()
    reader, reader_error = _reader_from_payload(body)
    if reader_error:
        return reader_error

    book_id = body.get('book_id')
    copy_id = body.get('book_copy_id')
    book = Book.query.filter_by(id=book_id, is_public=True).first() if book_id else None
    copy = BookCopy.query.get(copy_id) if copy_id else None
    if not book and not copy:
        return api_error('Debe indicar un libro o ejemplar para reservar.', 400)
    if copy and copy.availability_status in ('perdido', 'baja', 'reparacion'):
        return api_error('El ejemplar indicado no puede reservarse.', 409)

    current_priority = Reservation.query.filter_by(book_id=book.id if book else copy.book_id).count() + 1
    reservation = Reservation(
        reader_id=reader.id,
        book_id=book.id if book else copy.book_id,
        book_copy_id=copy.id if copy else None,
        status='pendiente',
        priority=current_priority,
        notes=sanitize(body.get('notes') or body.get('observaciones'), 500),
    )
    db.session.add(reservation)
    db.session.commit()
    return api_response({'reservation': reservation.to_dict()}, 'Reserva recibida. La biblioteca se comunicará para coordinar.', status=201)


@api_bp.route('/public/loan-requests', methods=['POST'], strict_slashes=False)
@limiter.limit('20 per hour')
def create_public_loan_request():
    body = get_json()
    reader, reader_error = _reader_from_payload(body)
    if reader_error:
        return reader_error

    book_id = body.get('book_id')
    copy_id = body.get('book_copy_id')
    copy = _available_copy(book_id=book_id, copy_id=copy_id)
    if not copy:
        return api_error('No hay ejemplares disponibles para solicitar préstamo. Podés realizar una reserva.', 409)

    loan = Loan(
        reader_id=reader.id,
        book_copy_id=copy.id,
        status='solicitado',
        notes=sanitize(body.get('notes') or body.get('observaciones'), 500),
    )
    db.session.add(loan)
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Solicitud recibida. Un funcionario confirmará el préstamo.', status=201)