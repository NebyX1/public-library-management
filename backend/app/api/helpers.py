from __future__ import annotations

import re
import unicodedata
from datetime import date, datetime, time
from functools import wraps
from typing import Any, Callable

import bleach
from email_validator import EmailNotValidError, validate_email
from flask import request
from flask_jwt_extended import get_jwt, get_jwt_identity, jwt_required

from ..models import User


def api_response(
    data: Any = None,
    message: str | None = None,
    errors: dict | list | None = None,
    status: int = 200,
):
    payload = {
        'success': 200 <= status < 400,
        'data': data,
        'message': message,
        'errors': errors,
    }
    return payload, status


def api_error(message: str, status: int = 400, errors: dict | list | None = None):
    return api_response(None, message, errors, status)


def get_json() -> dict:
    return request.get_json(silent=True) or {}


def sanitize(value: Any, max_length: int | None = None) -> str | None:
    if value is None:
        return None
    cleaned = bleach.clean(str(value), tags=[], attributes={}, strip=True).strip()
    if max_length is not None:
        cleaned = cleaned[:max_length]
    return cleaned or None


def require_text(body: dict, key: str, label: str, max_length: int = 255) -> tuple[str | None, tuple | None]:
    value = sanitize(body.get(key), max_length)
    if not value:
        return None, api_error(f'{label} es obligatorio.', 400, {key: 'required'})
    return value, None


def clean_email(value: Any) -> tuple[str | None, tuple | None]:
    email = sanitize(value, 160)
    if not email:
        return None, api_error('El email es obligatorio.', 400, {'email': 'required'})
    try:
        result = validate_email(email, check_deliverability=False)
        return result.normalized.lower(), None
    except EmailNotValidError:
        return None, api_error('El email no tiene un formato válido.', 400, {'email': 'invalid'})


def parse_bool(value: Any, default: bool = False) -> bool:
    if value is None:
        return default
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {'1', 'true', 'yes', 'si', 'sí', 'on'}


def parse_int(value: Any, default: int | None = None) -> int | None:
    if value in (None, ''):
        return default
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def parse_date(value: Any) -> date | None:
    if not value:
        return None
    if isinstance(value, date) and not isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value)).date()
    except ValueError:
        return None


def parse_time(value: Any) -> time | None:
    if not value:
        return None
    if isinstance(value, time):
        return value
    try:
        return time.fromisoformat(str(value))
    except ValueError:
        return None


def validate_choice(value: Any, allowed: tuple[str, ...], field: str, label: str):
    cleaned = sanitize(value, 80)
    if cleaned not in allowed:
        return None, api_error(f'{label} inválido.', 400, {field: f'allowed: {", ".join(allowed)}'})
    return cleaned, None


def validate_coordinates(latitude: Any, longitude: Any):
    try:
        lat = None if latitude in (None, '') else float(latitude)
        lng = None if longitude in (None, '') else float(longitude)
    except (TypeError, ValueError):
        return None, None, api_error('Latitud y longitud deben ser numéricas.', 400, {'coordinates': 'invalid'})
    if lat is not None and not -90 <= lat <= 90:
        return None, None, api_error('La latitud debe estar entre -90 y 90.', 400, {'latitude': 'range'})
    if lng is not None and not -180 <= lng <= 180:
        return None, None, api_error('La longitud debe estar entre -180 y 180.', 400, {'longitude': 'range'})
    return lat, lng, None


def normalize_isbn(value: Any) -> tuple[str | None, tuple | None]:
    isbn = sanitize(value, 24)
    if not isbn:
        return None, None
    compact = re.sub(r'[-\s]', '', isbn).upper()
    if len(compact) == 10:
        total = 0
        for index, char in enumerate(compact):
            if char == 'X' and index == 9:
                digit = 10
            elif char.isdigit():
                digit = int(char)
            else:
                return None, api_error('ISBN inválido.', 400, {'isbn': 'invalid'})
            total += digit * (10 - index)
        if total % 11 != 0:
            return None, api_error('ISBN inválido.', 400, {'isbn': 'checksum'})
    elif len(compact) == 13 and compact.isdigit():
        total = sum((1 if index % 2 == 0 else 3) * int(char) for index, char in enumerate(compact))
        if total % 10 != 0:
            return None, api_error('ISBN inválido.', 400, {'isbn': 'checksum'})
    else:
        return None, api_error('ISBN inválido.', 400, {'isbn': 'length'})
    return compact, None


def slugify(value: str) -> str:
    normalized = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode('ascii')
    slug = re.sub(r'[^a-zA-Z0-9]+', '-', normalized.lower()).strip('-')
    return slug or 'item'


def paginate(query, serializer: Callable[[Any], dict], default_per_page: int = 12):
    page = max(1, request.args.get('page', 1, type=int))
    per_page = min(100, max(1, request.args.get('per_page', default_per_page, type=int)))
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        'items': [serializer(item) for item in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'per_page': pagination.per_page,
        'pages': pagination.pages,
    }


def admin_required(func):
    @wraps(func)
    @jwt_required()
    def wrapper(*args, **kwargs):
        claims = get_jwt()
        if claims.get('type') != 'access':
            return api_error('Autenticación incompleta.', 403)
        user = User.query.get(int(get_jwt_identity()))
        if not user or not user.is_active or not user.is_admin:
            return api_error('Se requiere acceso de funcionario administrador.', 403)
        return func(*args, **kwargs)

    return wrapper


def current_admin() -> User | None:
    identity = get_jwt_identity()
    return User.query.get(int(identity)) if identity else None