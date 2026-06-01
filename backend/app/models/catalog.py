from datetime import datetime, timezone

from ..extensions import db


book_authors = db.Table(
    'book_authors',
    db.Column('book_id', db.Integer, db.ForeignKey('books.id', ondelete='CASCADE'), primary_key=True),
    db.Column('author_id', db.Integer, db.ForeignKey('authors.id', ondelete='CASCADE'), primary_key=True),
)


LOCATION_TYPES = (
    'sede',
    'sala',
    'deposito',
    'estanteria',
    'sector',
    'biblioteca_movil',
    'archivo',
)

PHYSICAL_STATES = ('nuevo', 'bueno', 'regular', 'deteriorado', 'reparacion')
COPY_STATUSES = (
    'disponible',
    'prestado',
    'reservado',
    'consulta_sala',
    'reparacion',
    'perdido',
    'baja',
)


def utc_now():
    return datetime.now(timezone.utc)


class Author(db.Model):
    __tablename__ = 'authors'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(160), nullable=False, unique=True, index=True)
    biography = db.Column(db.Text, nullable=True)
    country = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    def to_dict(self, include_count: bool = False) -> dict:
        data = {
            'id': self.id,
            'name': self.name,
            'biography': self.biography,
            'country': self.country,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_count:
            data['books_count'] = len(self.books)
        return data


class Category(db.Model):
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, unique=True, index=True)
    slug = db.Column(db.String(140), nullable=False, unique=True, index=True)
    description = db.Column(db.Text, nullable=True)
    color = db.Column(db.String(20), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    books = db.relationship('Book', back_populates='category')

    def to_dict(self, include_count: bool = False) -> dict:
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'color': self.color,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_count:
            data['books_count'] = len(self.books)
        return data


class Publisher(db.Model):
    __tablename__ = 'publishers'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(160), nullable=False, unique=True, index=True)
    city = db.Column(db.String(100), nullable=True)
    country = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    books = db.relationship('Book', back_populates='publisher')

    def to_dict(self, include_count: bool = False) -> dict:
        data = {
            'id': self.id,
            'name': self.name,
            'city': self.city,
            'country': self.country,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_count:
            data['books_count'] = len(self.books)
        return data


class Location(db.Model):
    __tablename__ = 'locations'

    id = db.Column(db.Integer, primary_key=True)
    parent_id = db.Column(db.Integer, db.ForeignKey('locations.id', ondelete='SET NULL'), nullable=True)
    name = db.Column(db.String(160), nullable=False, index=True)
    type = db.Column(db.Enum(*LOCATION_TYPES, name='location_type'), nullable=False, default='sede')
    address = db.Column(db.String(240), nullable=True)
    city = db.Column(db.String(120), nullable=True, default='Minas')
    department = db.Column(db.String(120), nullable=True, default='Lavalleja')
    latitude = db.Column(db.Numeric(10, 7), nullable=True)
    longitude = db.Column(db.Numeric(10, 7), nullable=True)
    hours = db.Column(db.String(240), nullable=True)
    phone = db.Column(db.String(80), nullable=True)
    email = db.Column(db.String(160), nullable=True)
    description = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    parent = db.relationship('Location', remote_side=[id], backref='children')
    copies = db.relationship('BookCopy', back_populates='location')
    events = db.relationship('CulturalEvent', back_populates='location')

    def to_dict(self, include_counts: bool = False) -> dict:
        available_count = sum(1 for copy in self.copies if copy.availability_status == 'disponible')
        data = {
            'id': self.id,
            'parent_id': self.parent_id,
            'name': self.name,
            'type': self.type,
            'address': self.address,
            'city': self.city,
            'department': self.department,
            'latitude': float(self.latitude) if self.latitude is not None else None,
            'longitude': float(self.longitude) if self.longitude is not None else None,
            'hours': self.hours,
            'phone': self.phone,
            'email': self.email,
            'description': self.description,
            'is_active': self.is_active,
            'available_copies_count': available_count,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_counts:
            data['copies_count'] = len(self.copies)
            data['events_count'] = len(self.events)
        return data


class Book(db.Model):
    __tablename__ = 'books'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(240), nullable=False, index=True)
    subtitle = db.Column(db.String(240), nullable=True)
    isbn = db.Column(db.String(20), unique=True, nullable=True, index=True)
    publisher_id = db.Column(db.Integer, db.ForeignKey('publishers.id', ondelete='SET NULL'), nullable=True)
    publication_year = db.Column(db.Integer, nullable=True, index=True)
    language = db.Column(db.String(80), nullable=True, default='Español')
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id', ondelete='SET NULL'), nullable=True, index=True)
    description = db.Column(db.Text, nullable=True)
    cover_url = db.Column(db.String(500), nullable=True)
    keywords = db.Column(db.String(500), nullable=True)
    is_public = db.Column(db.Boolean, default=True, nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    publisher = db.relationship('Publisher', back_populates='books')
    category = db.relationship('Category', back_populates='books')
    authors = db.relationship('Author', secondary=book_authors, backref=db.backref('books', lazy='select'))
    copies = db.relationship('BookCopy', back_populates='book', cascade='all, delete-orphan')
    reservations = db.relationship('Reservation', back_populates='book')

    @property
    def total_copies(self) -> int:
        return len([copy for copy in self.copies if copy.availability_status != 'baja'])

    @property
    def available_copies(self) -> int:
        return len([copy for copy in self.copies if copy.availability_status == 'disponible'])

    @property
    def is_available(self) -> bool:
        return self.available_copies > 0

    @property
    def author(self) -> str:
        return ', '.join(author.name for author in self.authors)

    @property
    def genre(self) -> str | None:
        return self.category.name if self.category else None

    @property
    def year(self) -> int | None:
        return self.publication_year

    @property
    def location(self) -> str | None:
        first_copy = next((copy for copy in self.copies if copy.location), None)
        return first_copy.location.name if first_copy else None

    def to_dict(self, include_copies: bool = False, include_private: bool = False) -> dict:
        copies = [copy for copy in self.copies if include_private or copy.availability_status != 'baja']
        data = {
            'id': self.id,
            'title': self.title,
            'subtitle': self.subtitle,
            'authors': [author.to_dict() for author in self.authors],
            'author_names': [author.name for author in self.authors],
            'author': self.author,
            'isbn': self.isbn,
            'publisher': self.publisher.to_dict() if self.publisher else None,
            'publisher_name': self.publisher.name if self.publisher else None,
            'publication_year': self.publication_year,
            'year': self.publication_year,
            'language': self.language,
            'category': self.category.to_dict() if self.category else None,
            'category_name': self.category.name if self.category else None,
            'genre': self.genre,
            'description': self.description,
            'cover_url': self.cover_url,
            'keywords': self.keywords,
            'is_public': self.is_public,
            'total_copies': len(copies),
            'available_copies': len([copy for copy in copies if copy.availability_status == 'disponible']),
            'is_available': self.is_available,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_copies:
            data['copies'] = [copy.to_dict(include_book=False) for copy in copies]
        return data


class BookCopy(db.Model):
    __tablename__ = 'book_copies'

    id = db.Column(db.Integer, primary_key=True)
    internal_id = db.Column(db.String(80), nullable=False, unique=True, index=True)
    inventory_code = db.Column(db.String(100), nullable=False, unique=True, index=True)
    barcode = db.Column(db.String(120), nullable=True, unique=True)
    book_id = db.Column(db.Integer, db.ForeignKey('books.id', ondelete='CASCADE'), nullable=False, index=True)
    location_id = db.Column(db.Integer, db.ForeignKey('locations.id', ondelete='SET NULL'), nullable=True, index=True)
    physical_state = db.Column(db.Enum(*PHYSICAL_STATES, name='book_copy_physical_state'), nullable=False, default='bueno')
    availability_status = db.Column(db.Enum(*COPY_STATUSES, name='book_copy_availability_status'), nullable=False, default='disponible', index=True)
    site = db.Column(db.String(120), nullable=True)
    room = db.Column(db.String(120), nullable=True)
    sector = db.Column(db.String(120), nullable=True)
    shelf = db.Column(db.String(120), nullable=True)
    notes = db.Column(db.Text, nullable=True)
    acquired_at = db.Column(db.Date, nullable=True)
    source = db.Column(db.String(160), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    book = db.relationship('Book', back_populates='copies')
    location = db.relationship('Location', back_populates='copies')
    loans = db.relationship('Loan', back_populates='book_copy')
    reservations = db.relationship('Reservation', back_populates='book_copy')

    @property
    def is_loanable(self) -> bool:
        return self.availability_status == 'disponible' and self.physical_state not in ('reparacion', 'deteriorado')

    def to_dict(self, include_book: bool = True) -> dict:
        data = {
            'id': self.id,
            'internal_id': self.internal_id,
            'inventory_code': self.inventory_code,
            'barcode': self.barcode,
            'book_id': self.book_id,
            'physical_state': self.physical_state,
            'availability_status': self.availability_status,
            'location_id': self.location_id,
            'location': self.location.to_dict() if self.location else None,
            'site': self.site,
            'room': self.room,
            'sector': self.sector,
            'shelf': self.shelf,
            'notes': self.notes,
            'acquired_at': self.acquired_at.isoformat() if self.acquired_at else None,
            'source': self.source,
            'is_loanable': self.is_loanable,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_book:
            data['book'] = self.book.to_dict(include_copies=False) if self.book else None
        return data