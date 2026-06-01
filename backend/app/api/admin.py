from __future__ import annotations

from datetime import datetime, timedelta

from flask import request
from sqlalchemy import or_


from . import api_bp
from .helpers import (
    admin_required,
    api_error,
    api_response,
    clean_email,
    current_admin,
    get_json,
    normalize_isbn,
    paginate,
    parse_bool,
    parse_date,
    parse_int,
    parse_time,
    require_text,
    sanitize,
    slugify,
    validate_choice,
    validate_coordinates,
)
from ..extensions import db
from ..models import (
    Author,
    Book,
    BookCopy,
    Category,
    CulturalEvent,
    Location,
    Loan,
    Publisher,
    Reader,
    Reservation,
    COPY_STATUSES,
    EVENT_AUDIENCES,
    EVENT_TYPES,
    LOCATION_TYPES,
    LOAN_STATUSES,
    PHYSICAL_STATES,
    READER_STATUSES,
    RESERVATION_STATUSES,
    User,
)


def _unique_slug(name: str, current_id: int | None = None) -> str:
    base = slugify(name)
    candidate = base
    counter = 2
    while True:
        query = Category.query.filter_by(slug=candidate)
        if current_id:
            query = query.filter(Category.id != current_id)
        if not query.first():
            return candidate
        candidate = f'{base}-{counter}'
        counter += 1


def _get_or_create_author(name: str) -> Author:
    author = Author.query.filter(Author.name.ilike(name)).first()
    if author:
        return author
    author = Author(name=name)
    db.session.add(author)
    db.session.flush()
    return author


def _get_or_create_category(name: str | None) -> Category | None:
    if not name:
        return None
    category = Category.query.filter(Category.name.ilike(name)).first()
    if category:
        return category
    category = Category(name=name, slug=_unique_slug(name))
    db.session.add(category)
    db.session.flush()
    return category


def _get_or_create_publisher(name: str | None) -> Publisher | None:
    if not name:
        return None
    publisher = Publisher.query.filter(Publisher.name.ilike(name)).first()
    if publisher:
        return publisher
    publisher = Publisher(name=name)
    db.session.add(publisher)
    db.session.flush()
    return publisher


def _set_book_authors(book: Book, payload) -> None:
    author_names: list[str] = []
    if isinstance(payload.get('authors'), list):
        for item in payload['authors']:
            if isinstance(item, dict) and item.get('id'):
                author = Author.query.get(item['id'])
                if author:
                    book.authors.append(author)
            elif isinstance(item, dict):
                name = sanitize(item.get('name'), 160)
                if name:
                    author_names.append(name)
            else:
                name = sanitize(item, 160)
                if name:
                    author_names.append(name)
    elif payload.get('author_names'):
        author_names = [sanitize(part, 160) for part in str(payload['author_names']).split(',')]
    elif payload.get('author'):
        author_names = [sanitize(part, 160) for part in str(payload['author']).split(',')]

    for name in [name for name in author_names if name]:
        book.authors.append(_get_or_create_author(name))


def _book_payload(book: Book, body: dict, partial: bool = False) -> tuple[Book | None, tuple | None]:
    if not partial or 'title' in body:
        title, error = require_text(body, 'title', 'El título', 240)
        if error:
            return None, error
        book.title = title
    if 'subtitle' in body:
        book.subtitle = sanitize(body.get('subtitle'), 240)
    if 'isbn' in body or not partial:
        isbn, isbn_error = normalize_isbn(body.get('isbn'))
        if isbn_error:
            return None, isbn_error
        if isbn:
            existing = Book.query.filter_by(isbn=isbn).first()
            if existing and existing.id != book.id:
                return None, api_error('Ya existe un libro con ese ISBN.', 409)
        book.isbn = isbn
    if 'publication_year' in body or 'year' in body:
        book.publication_year = parse_int(body.get('publication_year', body.get('year')))
    if 'language' in body or not partial:
        book.language = sanitize(body.get('language'), 80) or 'Español'
    if 'description' in body:
        book.description = sanitize(body.get('description'), 4000)
    if 'cover_url' in body:
        book.cover_url = sanitize(body.get('cover_url'), 500)
    if 'keywords' in body:
        book.keywords = sanitize(body.get('keywords'), 500)
    if 'is_public' in body:
        book.is_public = parse_bool(body.get('is_public'), True)

    if 'category_id' in body:
        book.category = Category.query.get(body.get('category_id')) if body.get('category_id') else None
    elif 'category_name' in body or 'genre' in body:
        book.category = _get_or_create_category(sanitize(body.get('category_name') or body.get('genre'), 120))

    if 'publisher_id' in body:
        book.publisher = Publisher.query.get(body.get('publisher_id')) if body.get('publisher_id') else None
    elif 'publisher_name' in body or 'publisher' in body:
        publisher_value = body.get('publisher_name') or (body.get('publisher') if isinstance(body.get('publisher'), str) else None)
        book.publisher = _get_or_create_publisher(sanitize(publisher_value, 160))

    if any(key in body for key in ('authors', 'author_names', 'author')):
        book.authors.clear()
        _set_book_authors(book, body)
    if not partial and not book.authors:
        return None, api_error('Debe indicar al menos un autor.', 400, {'authors': 'required'})
    return book, None


def _location_payload(location: Location, body: dict, partial: bool = False) -> tuple[Location | None, tuple | None]:
    if not partial or 'name' in body:
        name, error = require_text(body, 'name', 'El nombre', 160)
        if error:
            return None, error
        location.name = name
    if 'type' in body or not partial:
        location_type, error = validate_choice(body.get('type') or 'sede', LOCATION_TYPES, 'type', 'Tipo de ubicación')
        if error:
            return None, error
        location.type = location_type
    if 'parent_id' in body:
        location.parent_id = parse_int(body.get('parent_id'))
    lat, lng, coord_error = validate_coordinates(body.get('latitude'), body.get('longitude'))
    if coord_error:
        return None, coord_error
    if 'latitude' in body:
        location.latitude = lat
    if 'longitude' in body:
        location.longitude = lng
    for field, limit in (
        ('address', 240),
        ('city', 120),
        ('department', 120),
        ('hours', 240),
        ('phone', 80),
        ('email', 160),
        ('description', 1000),
    ):
        if field in body:
            setattr(location, field, sanitize(body.get(field), limit))
    if not partial:
        location.city = location.city or 'Minas'
        location.department = location.department or 'Lavalleja'
    if 'is_active' in body:
        location.is_active = parse_bool(body.get('is_active'), True)
    return location, None


def _reader_payload(reader: Reader, body: dict, partial: bool = False) -> tuple[Reader | None, tuple | None]:
    for key, label, limit in (
        ('first_name', 'El nombre', 100),
        ('last_name', 'El apellido', 100),
        ('document', 'El documento', 40),
    ):
        if not partial or key in body:
            value, error = require_text(body, key, label, limit)
            if error:
                return None, error
            setattr(reader, key, value)
    if not partial or 'email' in body:
        email, error = clean_email(body.get('email'))
        if error:
            return None, error
        reader.email = email
    if 'document' in body or not partial:
        existing = Reader.query.filter_by(document=reader.document).first()
        if existing and existing.id != reader.id:
            return None, api_error('Ya existe un lector con ese documento.', 409)
    for field, limit in (('phone', 80), ('address', 240), ('locality', 120), ('notes', 1000)):
        if field in body:
            setattr(reader, field, sanitize(body.get(field), limit))
    if 'birth_date' in body:
        reader.birth_date = parse_date(body.get('birth_date'))
    if 'status' in body:
        status, error = validate_choice(body.get('status'), READER_STATUSES, 'status', 'Estado de lector')
        if error:
            return None, error
        reader.status = status
    return reader, None


@api_bp.route('/admin/dashboard', methods=['GET'], strict_slashes=False)
@admin_required
def admin_dashboard():
    total_books = Book.query.count()
    total_copies = BookCopy.query.count()
    available_copies = BookCopy.query.filter_by(availability_status='disponible').count()
    loaned_copies = BookCopy.query.filter_by(availability_status='prestado').count()
    pending_reservations = Reservation.query.filter_by(status='pendiente').count()
    overdue_loans = Loan.query.filter(Loan.status.in_(('aprobado', 'retirado')), Loan.due_at < datetime.utcnow()).count()
    upcoming_events = CulturalEvent.query.filter(CulturalEvent.date >= datetime.utcnow().date()).count()
    readers = Reader.query.count()

    return api_response({
        'metrics': {
            'total_books': total_books,
            'total_copies': total_copies,
            'available_copies': available_copies,
            'loaned_copies': loaned_copies,
            'pending_reservations': pending_reservations,
            'overdue_loans': overdue_loans,
            'upcoming_events': upcoming_events,
            'readers': readers,
        },
        'latest_loans': [loan.to_dict() for loan in Loan.query.order_by(Loan.created_at.desc()).limit(6).all()],
        'pending_reservations': [reservation.to_dict() for reservation in Reservation.query.filter_by(status='pendiente').order_by(Reservation.created_at.desc()).limit(6).all()],
        'inventory_alerts': [copy.to_dict() for copy in BookCopy.query.filter(BookCopy.availability_status.in_(('reparacion', 'perdido'))).limit(6).all()],
    })


@api_bp.route('/admin/books', methods=['GET'], strict_slashes=False)
@admin_required
def admin_books_list():
    query = Book.query
    search = (request.args.get('q') or request.args.get('search') or '').strip()
    if search:
        like = f'%{search}%'
        query = query.outerjoin(Book.authors).outerjoin(Book.category).filter(
            or_(Book.title.ilike(like), Book.isbn.ilike(like), Author.name.ilike(like), Category.name.ilike(like))
        ).distinct()
    return api_response(paginate(query.order_by(Book.updated_at.desc()), lambda book: book.to_dict(include_copies=True), 20))


@api_bp.route('/admin/books', methods=['POST'], strict_slashes=False)
@admin_required
def admin_books_create():
    book = Book()
    book, error = _book_payload(book, get_json(), partial=False)
    if error:
        return error
    db.session.add(book)
    db.session.commit()
    return api_response({'book': book.to_dict(include_copies=True)}, 'Libro creado.', status=201)


@api_bp.route('/admin/books/<int:book_id>', methods=['GET'], strict_slashes=False)
@admin_required
def admin_books_detail(book_id: int):
    book = Book.query.get_or_404(book_id)
    return api_response({'book': book.to_dict(include_copies=True)})


@api_bp.route('/admin/books/<int:book_id>', methods=['PUT'], strict_slashes=False)
@admin_required
def admin_books_update(book_id: int):
    book = Book.query.get_or_404(book_id)
    book, error = _book_payload(book, get_json(), partial=True)
    if error:
        return error
    db.session.commit()
    return api_response({'book': book.to_dict(include_copies=True)}, 'Libro actualizado.')


@api_bp.route('/admin/books/<int:book_id>', methods=['DELETE'], strict_slashes=False)
@admin_required
def admin_books_delete(book_id: int):
    book = Book.query.get_or_404(book_id)
    book.is_public = False
    db.session.commit()
    return api_response({'book': book.to_dict()}, 'Libro desactivado del catálogo público.')


@api_bp.route('/admin/authors', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_authors():
    if request.method == 'GET':
        return api_response({'items': [author.to_dict(include_count=True) for author in Author.query.order_by(Author.name.asc()).all()]})
    body = get_json()
    name, error = require_text(body, 'name', 'El nombre', 160)
    if error:
        return error
    if Author.query.filter(Author.name.ilike(name)).first():
        return api_error('Ya existe ese autor.', 409)
    author = Author(name=name, biography=sanitize(body.get('biography'), 3000), country=sanitize(body.get('country'), 100))
    db.session.add(author)
    db.session.commit()
    return api_response({'author': author.to_dict()}, 'Autor creado.', status=201)


@api_bp.route('/admin/authors/<int:author_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_author_detail(author_id: int):
    author = Author.query.get_or_404(author_id)
    if request.method == 'GET':
        return api_response({'author': author.to_dict(include_count=True)})
    if request.method == 'DELETE':
        db.session.delete(author)
        db.session.commit()
        return api_response(message='Autor eliminado.')
    body = get_json()
    if 'name' in body:
        name, error = require_text(body, 'name', 'El nombre', 160)
        if error:
            return error
        author.name = name
    author.biography = sanitize(body.get('biography'), 3000) if 'biography' in body else author.biography
    author.country = sanitize(body.get('country'), 100) if 'country' in body else author.country
    db.session.commit()
    return api_response({'author': author.to_dict()}, 'Autor actualizado.')


@api_bp.route('/admin/categories', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_categories():
    if request.method == 'GET':
        return api_response({'items': [category.to_dict(include_count=True) for category in Category.query.order_by(Category.name.asc()).all()]})
    body = get_json()
    name, error = require_text(body, 'name', 'El nombre', 120)
    if error:
        return error
    category = Category(name=name, slug=_unique_slug(name), description=sanitize(body.get('description'), 1000), color=sanitize(body.get('color'), 20))
    db.session.add(category)
    db.session.commit()
    return api_response({'category': category.to_dict()}, 'Categoría creada.', status=201)


@api_bp.route('/admin/categories/<int:category_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_category_detail(category_id: int):
    category = Category.query.get_or_404(category_id)
    if request.method == 'GET':
        return api_response({'category': category.to_dict(include_count=True)})
    if request.method == 'DELETE':
        db.session.delete(category)
        db.session.commit()
        return api_response(message='Categoría eliminada.')
    body = get_json()
    if 'name' in body:
        name, error = require_text(body, 'name', 'El nombre', 120)
        if error:
            return error
        category.name = name
        category.slug = _unique_slug(name, category.id)
    if 'description' in body:
        category.description = sanitize(body.get('description'), 1000)
    if 'color' in body:
        category.color = sanitize(body.get('color'), 20)
    db.session.commit()
    return api_response({'category': category.to_dict()}, 'Categoría actualizada.')


@api_bp.route('/admin/publishers', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_publishers():
    if request.method == 'GET':
        return api_response({'items': [publisher.to_dict(include_count=True) for publisher in Publisher.query.order_by(Publisher.name.asc()).all()]})
    body = get_json()
    name, error = require_text(body, 'name', 'El nombre', 160)
    if error:
        return error
    publisher = Publisher(name=name, city=sanitize(body.get('city'), 100), country=sanitize(body.get('country'), 100))
    db.session.add(publisher)
    db.session.commit()
    return api_response({'publisher': publisher.to_dict()}, 'Editorial creada.', status=201)


@api_bp.route('/admin/publishers/<int:publisher_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_publisher_detail(publisher_id: int):
    publisher = Publisher.query.get_or_404(publisher_id)
    if request.method == 'GET':
        return api_response({'publisher': publisher.to_dict(include_count=True)})
    if request.method == 'DELETE':
        db.session.delete(publisher)
        db.session.commit()
        return api_response(message='Editorial eliminada.')
    body = get_json()
    if 'name' in body:
        name, error = require_text(body, 'name', 'El nombre', 160)
        if error:
            return error
        publisher.name = name
    if 'city' in body:
        publisher.city = sanitize(body.get('city'), 100)
    if 'country' in body:
        publisher.country = sanitize(body.get('country'), 100)
    db.session.commit()
    return api_response({'publisher': publisher.to_dict()}, 'Editorial actualizada.')


@api_bp.route('/admin/book-copies', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_book_copies():
    if request.method == 'GET':
        query = BookCopy.query
        book_id = request.args.get('book_id', type=int)
        if book_id:
            query = query.filter_by(book_id=book_id)
        status = request.args.get('status')
        if status:
            query = query.filter_by(availability_status=status)
        return api_response(paginate(query.order_by(BookCopy.updated_at.desc()), lambda copy: copy.to_dict(), 20))
    body = get_json()
    book = Book.query.get(body.get('book_id'))
    if not book:
        return api_error('Libro no encontrado.', 404)
    internal_id, error = require_text(body, 'internal_id', 'El ID interno', 80)
    if error:
        return error
    inventory_code, error = require_text(body, 'inventory_code', 'El código de inventario', 100)
    if error:
        return error
    physical_state, error = validate_choice(body.get('physical_state') or 'bueno', PHYSICAL_STATES, 'physical_state', 'Estado físico')
    if error:
        return error
    availability_status, error = validate_choice(body.get('availability_status') or 'disponible', COPY_STATUSES, 'availability_status', 'Estado de disponibilidad')
    if error:
        return error
    copy = BookCopy(
        book_id=book.id,
        internal_id=internal_id,
        inventory_code=inventory_code,
        barcode=sanitize(body.get('barcode'), 120),
        location_id=parse_int(body.get('location_id')),
        physical_state=physical_state,
        availability_status=availability_status,
        site=sanitize(body.get('site'), 120),
        room=sanitize(body.get('room'), 120),
        sector=sanitize(body.get('sector'), 120),
        shelf=sanitize(body.get('shelf'), 120),
        notes=sanitize(body.get('notes'), 1000),
        acquired_at=parse_date(body.get('acquired_at')),
        source=sanitize(body.get('source'), 160),
    )
    db.session.add(copy)
    db.session.commit()
    return api_response({'book_copy': copy.to_dict()}, 'Ejemplar creado.', status=201)


@api_bp.route('/admin/book-copies/<int:copy_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_book_copy_detail(copy_id: int):
    copy = BookCopy.query.get_or_404(copy_id)
    if request.method == 'GET':
        return api_response({'book_copy': copy.to_dict()})
    if request.method == 'DELETE':
        copy.availability_status = 'baja'
        db.session.commit()
        return api_response({'book_copy': copy.to_dict()}, 'Ejemplar dado de baja.')
    body = get_json()
    if 'book_id' in body:
        if not Book.query.get(body.get('book_id')):
            return api_error('Libro no encontrado.', 404)
        copy.book_id = body.get('book_id')
    for field, limit in (('internal_id', 80), ('inventory_code', 100), ('barcode', 120), ('site', 120), ('room', 120), ('sector', 120), ('shelf', 120), ('notes', 1000), ('source', 160)):
        if field in body:
            setattr(copy, field, sanitize(body.get(field), limit))
    if 'location_id' in body:
        copy.location_id = parse_int(body.get('location_id'))
    if 'physical_state' in body:
        physical_state, error = validate_choice(body.get('physical_state'), PHYSICAL_STATES, 'physical_state', 'Estado físico')
        if error:
            return error
        copy.physical_state = physical_state
    if 'availability_status' in body:
        availability_status, error = validate_choice(body.get('availability_status'), COPY_STATUSES, 'availability_status', 'Estado de disponibilidad')
        if error:
            return error
        copy.availability_status = availability_status
    if 'acquired_at' in body:
        copy.acquired_at = parse_date(body.get('acquired_at'))
    db.session.commit()
    return api_response({'book_copy': copy.to_dict()}, 'Ejemplar actualizado.')


@api_bp.route('/admin/locations', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_locations():
    if request.method == 'GET':
        return api_response({'items': [location.to_dict(include_counts=True) for location in Location.query.order_by(Location.name.asc()).all()]})
    location = Location()
    location, error = _location_payload(location, get_json(), partial=False)
    if error:
        return error
    db.session.add(location)
    db.session.commit()
    return api_response({'location': location.to_dict(include_counts=True)}, 'Ubicación creada.', status=201)


@api_bp.route('/admin/locations/<int:location_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_location_detail(location_id: int):
    location = Location.query.get_or_404(location_id)
    if request.method == 'GET':
        return api_response({'location': location.to_dict(include_counts=True)})
    if request.method == 'DELETE':
        location.is_active = False
        db.session.commit()
        return api_response({'location': location.to_dict(include_counts=True)}, 'Ubicación desactivada.')
    location, error = _location_payload(location, get_json(), partial=True)
    if error:
        return error
    db.session.commit()
    return api_response({'location': location.to_dict(include_counts=True)}, 'Ubicación actualizada.')


@api_bp.route('/admin/readers', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_readers():
    if request.method == 'GET':
        query = Reader.query
        search = (request.args.get('search') or '').strip()
        if search:
            like = f'%{search}%'
            query = query.filter(or_(Reader.first_name.ilike(like), Reader.last_name.ilike(like), Reader.document.ilike(like), Reader.email.ilike(like)))
        return api_response(paginate(query.order_by(Reader.updated_at.desc()), lambda reader: reader.to_dict(), 20))
    reader = Reader()
    reader, error = _reader_payload(reader, get_json(), partial=False)
    if error:
        return error
    db.session.add(reader)
    db.session.commit()
    return api_response({'reader': reader.to_dict()}, 'Lector creado.', status=201)


@api_bp.route('/admin/readers/<int:reader_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_reader_detail(reader_id: int):
    reader = Reader.query.get_or_404(reader_id)
    if request.method == 'GET':
        return api_response({'reader': reader.to_dict(include_history=True)})
    if request.method == 'DELETE':
        reader.status = 'bloqueado'
        db.session.commit()
        return api_response({'reader': reader.to_dict()}, 'Lector bloqueado.')
    reader, error = _reader_payload(reader, get_json(), partial=True)
    if error:
        return error
    db.session.commit()
    return api_response({'reader': reader.to_dict()}, 'Lector actualizado.')


@api_bp.route('/admin/loans', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_loans():
    if request.method == 'GET':
        query = Loan.query
        status = request.args.get('status')
        if status:
            query = query.filter_by(status=status)
        return api_response(paginate(query.order_by(Loan.updated_at.desc()), lambda loan: loan.to_dict(), 20))
    body = get_json()
    reader = Reader.query.get(body.get('reader_id'))
    copy = BookCopy.query.get(body.get('book_copy_id'))
    if not reader or not copy:
        return api_error('Lector y ejemplar son obligatorios.', 400)
    if reader.status != 'activo':
        return api_error('El lector no está activo.', 409)
    if copy.availability_status != 'disponible':
        return api_error('No se puede prestar un ejemplar no disponible.', 409)
    loan = Loan(reader_id=reader.id, book_copy_id=copy.id, status='solicitado', notes=sanitize(body.get('notes'), 1000))
    db.session.add(loan)
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Solicitud de préstamo creada.', status=201)


@api_bp.route('/admin/loans/<int:loan_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_loan_detail(loan_id: int):
    loan = Loan.query.get_or_404(loan_id)
    if request.method == 'GET':
        return api_response({'loan': loan.to_dict()})
    if request.method == 'DELETE':
        loan.status = 'cancelado'
        if loan.book_copy.availability_status == 'prestado':
            loan.book_copy.availability_status = 'disponible'
        db.session.commit()
        return api_response({'loan': loan.to_dict()}, 'Préstamo cancelado.')
    body = get_json()
    if 'status' in body:
        status, error = validate_choice(body.get('status'), LOAN_STATUSES, 'status', 'Estado de préstamo')
        if error:
            return error
        loan.status = status
    if 'due_at' in body:
        due_date = parse_date(body.get('due_at'))
        loan.due_at = datetime.combine(due_date, datetime.min.time()) if due_date else loan.due_at
    if 'notes' in body:
        loan.notes = sanitize(body.get('notes'), 1000)
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Préstamo actualizado.')


@api_bp.route('/admin/loans/<int:loan_id>/approve', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_loan_approve(loan_id: int):
    loan = Loan.query.get_or_404(loan_id)
    if loan.book_copy.availability_status != 'disponible':
        return api_error('No se puede aprobar: el ejemplar no está disponible.', 409)
    if loan.book_copy.physical_state in ('reparacion', 'deteriorado'):
        return api_error('No se puede aprobar: el ejemplar requiere revisión.', 409)
    now = datetime.utcnow()
    loan.status = 'aprobado'
    loan.approved_at = now
    loan.due_at = now + timedelta(days=15)
    loan.approved_by_id = current_admin().id if current_admin() else None
    loan.book_copy.availability_status = 'prestado'
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Préstamo aprobado.')


@api_bp.route('/admin/loans/<int:loan_id>/return', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_loan_return(loan_id: int):
    loan = Loan.query.get_or_404(loan_id)
    loan.status = 'devuelto'
    loan.returned_at = datetime.utcnow()
    loan.returned_by_id = current_admin().id if current_admin() else None
    loan.book_copy.availability_status = 'disponible'
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Devolución registrada.')


@api_bp.route('/admin/loans/<int:loan_id>/renew', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_loan_renew(loan_id: int):
    loan = Loan.query.get_or_404(loan_id)
    if loan.status not in ('aprobado', 'retirado'):
        return api_error('Solo se pueden renovar préstamos aprobados o retirados.', 409)
    base = loan.due_at or datetime.utcnow()
    loan.due_at = base + timedelta(days=15)
    loan.renewals += 1
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Préstamo renovado.')


@api_bp.route('/admin/loans/<int:loan_id>/reject', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_loan_reject(loan_id: int):
    loan = Loan.query.get_or_404(loan_id)
    loan.status = 'rechazado'
    if loan.book_copy.availability_status == 'prestado':
        loan.book_copy.availability_status = 'disponible'
    db.session.commit()
    return api_response({'loan': loan.to_dict()}, 'Préstamo rechazado.')


@api_bp.route('/admin/reservations', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_reservations():
    if request.method == 'GET':
        query = Reservation.query
        status = request.args.get('status')
        if status:
            query = query.filter_by(status=status)
        return api_response(paginate(query.order_by(Reservation.updated_at.desc()), lambda reservation: reservation.to_dict(), 20))
    body = get_json()
    reader = Reader.query.get(body.get('reader_id'))
    book = Book.query.get(body.get('book_id')) if body.get('book_id') else None
    copy = BookCopy.query.get(body.get('book_copy_id')) if body.get('book_copy_id') else None
    if not reader or not (book or copy):
        return api_error('Lector y libro o ejemplar son obligatorios.', 400)
    reservation = Reservation(reader_id=reader.id, book_id=book.id if book else copy.book_id, book_copy_id=copy.id if copy else None, notes=sanitize(body.get('notes'), 1000))
    db.session.add(reservation)
    db.session.commit()
    return api_response({'reservation': reservation.to_dict()}, 'Reserva creada.', status=201)


@api_bp.route('/admin/reservations/<int:reservation_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_reservation_detail(reservation_id: int):
    reservation = Reservation.query.get_or_404(reservation_id)
    if request.method == 'GET':
        return api_response({'reservation': reservation.to_dict()})
    if request.method == 'DELETE':
        reservation.status = 'cancelada'
        if reservation.book_copy and reservation.book_copy.availability_status == 'reservado':
            reservation.book_copy.availability_status = 'disponible'
        db.session.commit()
        return api_response({'reservation': reservation.to_dict()}, 'Reserva cancelada.')
    body = get_json()
    if 'status' in body:
        status, error = validate_choice(body.get('status'), RESERVATION_STATUSES, 'status', 'Estado de reserva')
        if error:
            return error
        reservation.status = status
    if 'notes' in body:
        reservation.notes = sanitize(body.get('notes'), 1000)
    if 'priority' in body:
        reservation.priority = parse_int(body.get('priority'), reservation.priority) or reservation.priority
    db.session.commit()
    return api_response({'reservation': reservation.to_dict()}, 'Reserva actualizada.')


@api_bp.route('/admin/reservations/<int:reservation_id>/approve', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_reservation_approve(reservation_id: int):
    reservation = Reservation.query.get_or_404(reservation_id)
    copy = reservation.book_copy or BookCopy.query.filter_by(book_id=reservation.book_id, availability_status='disponible').first()
    if not copy or copy.availability_status != 'disponible':
        return api_error('No hay ejemplares disponibles para aprobar la reserva.', 409)
    reservation.status = 'aprobada'
    reservation.book_copy_id = copy.id
    reservation.pickup_deadline = datetime.utcnow() + timedelta(days=3)
    copy.availability_status = 'reservado'
    db.session.commit()
    return api_response({'reservation': reservation.to_dict()}, 'Reserva aprobada.')


@api_bp.route('/admin/reservations/<int:reservation_id>/cancel', methods=['PATCH'], strict_slashes=False)
@admin_required
def admin_reservation_cancel(reservation_id: int):
    reservation = Reservation.query.get_or_404(reservation_id)
    reservation.status = 'cancelada'
    if reservation.book_copy and reservation.book_copy.availability_status == 'reservado':
        reservation.book_copy.availability_status = 'disponible'
    db.session.commit()
    return api_response({'reservation': reservation.to_dict()}, 'Reserva cancelada.')


@api_bp.route('/admin/events', methods=['GET', 'POST'], strict_slashes=False)
@admin_required
def admin_events():
    if request.method == 'GET':
        return api_response(paginate(CulturalEvent.query.order_by(CulturalEvent.date.desc()), lambda event: event.to_dict(), 20))
    body = get_json()
    title, error = require_text(body, 'title', 'El título', 220)
    if error:
        return error
    description, error = require_text(body, 'description', 'La descripción', 4000)
    if error:
        return error
    event_date = parse_date(body.get('date'))
    if not event_date:
        return api_error('La fecha de la actividad es obligatoria.', 400)
    audience, error = validate_choice(body.get('audience') or 'todos', EVENT_AUDIENCES, 'audience', 'Público objetivo')
    if error:
        return error
    event_type, error = validate_choice(body.get('event_type') or body.get('type') or 'charla', EVENT_TYPES, 'event_type', 'Tipo de actividad')
    if error:
        return error
    event = CulturalEvent(
        title=title,
        description=description,
        date=event_date,
        time=parse_time(body.get('time')),
        location_id=parse_int(body.get('location_id')),
        audience=audience,
        event_type=event_type,
        capacity=parse_int(body.get('capacity')),
        requires_registration=parse_bool(body.get('requires_registration')),
        image_url=sanitize(body.get('image_url'), 500),
        is_published=parse_bool(body.get('is_published'), True),
    )
    db.session.add(event)
    db.session.commit()
    return api_response({'event': event.to_dict()}, 'Actividad creada.', status=201)


@api_bp.route('/admin/events/<int:event_id>', methods=['GET', 'PUT', 'DELETE'], strict_slashes=False)
@admin_required
def admin_event_detail(event_id: int):
    event = CulturalEvent.query.get_or_404(event_id)
    if request.method == 'GET':
        return api_response({'event': event.to_dict()})
    if request.method == 'DELETE':
        event.is_published = False
        db.session.commit()
        return api_response({'event': event.to_dict()}, 'Actividad despublicada.')
    body = get_json()
    for field, limit in (('title', 220), ('description', 4000), ('image_url', 500)):
        if field in body:
            setattr(event, field, sanitize(body.get(field), limit))
    if 'date' in body:
        event.date = parse_date(body.get('date')) or event.date
    if 'time' in body:
        event.time = parse_time(body.get('time'))
    if 'location_id' in body:
        event.location_id = parse_int(body.get('location_id'))
    if 'audience' in body:
        event.audience, error = validate_choice(body.get('audience'), EVENT_AUDIENCES, 'audience', 'Público objetivo')
        if error:
            return error
    if 'event_type' in body or 'type' in body:
        event.event_type, error = validate_choice(body.get('event_type') or body.get('type'), EVENT_TYPES, 'event_type', 'Tipo de actividad')
        if error:
            return error
    if 'capacity' in body:
        event.capacity = parse_int(body.get('capacity'))
    if 'requires_registration' in body:
        event.requires_registration = parse_bool(body.get('requires_registration'))
    if 'is_published' in body:
        event.is_published = parse_bool(body.get('is_published'), True)
    db.session.commit()
    return api_response({'event': event.to_dict()}, 'Actividad actualizada.')


@api_bp.route('/admin/users', methods=['GET'], strict_slashes=False)
@admin_required
def admin_users():
    users = User.query.order_by(User.name.asc()).all()
    return api_response({'items': [user.to_dict() for user in users]})