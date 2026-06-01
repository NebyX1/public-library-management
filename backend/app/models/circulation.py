from datetime import date, datetime, timezone

from ..extensions import db


READER_STATUSES = ('activo', 'suspendido', 'bloqueado')
LOAN_STATUSES = ('solicitado', 'aprobado', 'retirado', 'devuelto', 'vencido', 'cancelado', 'rechazado')
RESERVATION_STATUSES = ('pendiente', 'aprobada', 'cancelada', 'vencida')


def utc_now():
    return datetime.now(timezone.utc)


class Reader(db.Model):
    __tablename__ = 'readers'

    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    document = db.Column(db.String(40), nullable=False, unique=True, index=True)
    email = db.Column(db.String(160), nullable=False, index=True)
    phone = db.Column(db.String(80), nullable=True)
    address = db.Column(db.String(240), nullable=True)
    locality = db.Column(db.String(120), nullable=True)
    birth_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.Enum(*READER_STATUSES, name='reader_status'), nullable=False, default='activo')
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    loans = db.relationship('Loan', back_populates='reader')
    reservations = db.relationship('Reservation', back_populates='reader')

    @property
    def full_name(self) -> str:
        return f'{self.first_name} {self.last_name}'.strip()

    def to_dict(self, include_history: bool = False) -> dict:
        data = {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': self.full_name,
            'document': self.document,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'locality': self.locality,
            'birth_date': self.birth_date.isoformat() if isinstance(self.birth_date, date) else None,
            'status': self.status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_history:
            data['loans'] = [loan.to_dict(include_reader=False) for loan in self.loans]
            data['reservations'] = [reservation.to_dict(include_reader=False) for reservation in self.reservations]
        return data


class Loan(db.Model):
    __tablename__ = 'loans'

    id = db.Column(db.Integer, primary_key=True)
    reader_id = db.Column(db.Integer, db.ForeignKey('readers.id', ondelete='CASCADE'), nullable=False, index=True)
    book_copy_id = db.Column(db.Integer, db.ForeignKey('book_copies.id', ondelete='RESTRICT'), nullable=False, index=True)
    requested_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    approved_at = db.Column(db.DateTime, nullable=True)
    picked_up_at = db.Column(db.DateTime, nullable=True)
    due_at = db.Column(db.DateTime, nullable=True)
    returned_at = db.Column(db.DateTime, nullable=True)
    status = db.Column(db.Enum(*LOAN_STATUSES, name='loan_status'), nullable=False, default='solicitado', index=True)
    renewals = db.Column(db.Integer, default=0, nullable=False)
    notes = db.Column(db.Text, nullable=True)
    approved_by_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    returned_by_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    reader = db.relationship('Reader', back_populates='loans')
    book_copy = db.relationship('BookCopy', back_populates='loans')
    approved_by = db.relationship('User', foreign_keys=[approved_by_id])
    returned_by = db.relationship('User', foreign_keys=[returned_by_id])

    def to_dict(self, include_reader: bool = True) -> dict:
        data = {
            'id': self.id,
            'reader_id': self.reader_id,
            'book_copy_id': self.book_copy_id,
            'requested_at': self.requested_at.isoformat(),
            'approved_at': self.approved_at.isoformat() if self.approved_at else None,
            'picked_up_at': self.picked_up_at.isoformat() if self.picked_up_at else None,
            'due_at': self.due_at.isoformat() if self.due_at else None,
            'returned_at': self.returned_at.isoformat() if self.returned_at else None,
            'status': self.status,
            'renewals': self.renewals,
            'notes': self.notes,
            'approved_by': self.approved_by.to_dict() if self.approved_by else None,
            'returned_by': self.returned_by.to_dict() if self.returned_by else None,
            'book_copy': self.book_copy.to_dict() if self.book_copy else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_reader:
            data['reader'] = self.reader.to_dict() if self.reader else None
        return data


class Reservation(db.Model):
    __tablename__ = 'reservations'

    id = db.Column(db.Integer, primary_key=True)
    reader_id = db.Column(db.Integer, db.ForeignKey('readers.id', ondelete='CASCADE'), nullable=False, index=True)
    book_id = db.Column(db.Integer, db.ForeignKey('books.id', ondelete='CASCADE'), nullable=True, index=True)
    book_copy_id = db.Column(db.Integer, db.ForeignKey('book_copies.id', ondelete='SET NULL'), nullable=True, index=True)
    reserved_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    status = db.Column(db.Enum(*RESERVATION_STATUSES, name='reservation_status'), nullable=False, default='pendiente', index=True)
    priority = db.Column(db.Integer, default=1, nullable=False)
    pickup_deadline = db.Column(db.DateTime, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    reader = db.relationship('Reader', back_populates='reservations')
    book = db.relationship('Book', back_populates='reservations')
    book_copy = db.relationship('BookCopy', back_populates='reservations')

    def to_dict(self, include_reader: bool = True) -> dict:
        data = {
            'id': self.id,
            'reader_id': self.reader_id,
            'book_id': self.book_id,
            'book_copy_id': self.book_copy_id,
            'reserved_at': self.reserved_at.isoformat(),
            'status': self.status,
            'priority': self.priority,
            'pickup_deadline': self.pickup_deadline.isoformat() if self.pickup_deadline else None,
            'notes': self.notes,
            'book': self.book.to_dict() if self.book else None,
            'book_copy': self.book_copy.to_dict() if self.book_copy else None,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }
        if include_reader:
            data['reader'] = self.reader.to_dict() if self.reader else None
        return data