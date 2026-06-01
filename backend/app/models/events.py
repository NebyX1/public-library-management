from datetime import date, datetime, timezone

from ..extensions import db


EVENT_AUDIENCES = ('ninos', 'jovenes', 'adultos', 'adultos_mayores', 'todos')
EVENT_TYPES = ('taller', 'lectura', 'presentacion', 'charla', 'club_lectura', 'exposicion')


def utc_now():
    return datetime.now(timezone.utc)


class CulturalEvent(db.Model):
    __tablename__ = 'cultural_events'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(220), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    date = db.Column(db.Date, nullable=False, index=True)
    time = db.Column(db.Time, nullable=True)
    location_id = db.Column(db.Integer, db.ForeignKey('locations.id', ondelete='SET NULL'), nullable=True, index=True)
    audience = db.Column(db.Enum(*EVENT_AUDIENCES, name='event_audience'), nullable=False, default='todos')
    event_type = db.Column(db.Enum(*EVENT_TYPES, name='event_type'), nullable=False, default='charla')
    capacity = db.Column(db.Integer, nullable=True)
    requires_registration = db.Column(db.Boolean, default=False, nullable=False)
    image_url = db.Column(db.String(500), nullable=True)
    is_published = db.Column(db.Boolean, default=True, nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=utc_now, nullable=False)
    updated_at = db.Column(db.DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    location = db.relationship('Location', back_populates='events')

    @property
    def status(self) -> str:
        return 'finalizado' if self.date < date.today() else 'proximo'

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'date': self.date.isoformat(),
            'time': self.time.isoformat(timespec='minutes') if self.time else None,
            'location_id': self.location_id,
            'location': self.location.to_dict() if self.location else None,
            'audience': self.audience,
            'event_type': self.event_type,
            'capacity': self.capacity,
            'requires_registration': self.requires_registration,
            'image_url': self.image_url,
            'is_published': self.is_published,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }