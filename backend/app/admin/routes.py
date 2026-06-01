"""Legacy Flask HTML admin panel kept for auth/user compatibility."""
import random
from datetime import datetime, timezone
from functools import wraps

from flask import (
    render_template,
    redirect,
    url_for,
    request,
    flash,
    session,
    current_app,
    abort,
)
from flask_login import login_user, logout_user, login_required, current_user
from . import admin_bp
from .forms import (
    AdminLoginForm,
    TwoFAForm,
    CreateUserForm,
    EditUserForm,
)
from ..extensions import db
from ..models import User, TwoFactorCode, ActivityLog, Book, BookCopy
from ..services.email_service import send_2fa_email

# Helpers


def _require_admin_role(f):
    """Decorator: allow only admin and super_admin users."""
    @wraps(f)
    def decorated(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin:
            abort(403)
        return f(*args, **kwargs)
    return decorated


def _require_super_admin(f):
    """Decorator: allow only super_admin users."""
    @wraps(f)
    def decorated(*args, **kwargs):
        is_allowed = (
            current_user.is_authenticated
            and current_user.is_super_admin
        )
        if not is_allowed:
            abort(403)
        return f(*args, **kwargs)
    return decorated


def _log_admin(action: str, details: str | None = None):
    username = (
        current_user.name
        if current_user.is_authenticated
        else "SISTEMA"
    )
    log = ActivityLog(
        user_id=current_user.id if current_user.is_authenticated else None,
        username=username,
        action=f"admin:{action}",
        details=details,
        ip_address=request.remote_addr,
        user_agent=request.user_agent.string,
    )
    db.session.add(log)


# Login


@admin_bp.route("/login", methods=["GET", "POST"])
def login():
    if current_user.is_authenticated and current_user.is_admin:
        return redirect(url_for("admin.dashboard"))

    # Generate fresh math captcha on every GET
    if request.method == "GET" or "captcha_answer" not in session:
        a, b = random.randint(1, 20), random.randint(1, 20)
        session["captcha_answer"] = a + b
        session["captcha_question"] = f"{a} + {b} = ?"

    form = AdminLoginForm()
    if form.validate_on_submit():
        # Validate captcha first (before DB hit)
        if form.captcha.data != session.get("captcha_answer"):
            flash("Verificación de seguridad incorrecta.", "error")
            a, b = random.randint(1, 20), random.randint(1, 20)
            session["captcha_answer"] = a + b
            session["captcha_question"] = f"{a} + {b} = ?"
            return render_template(
                "login.html",
                form=form,
                captcha_question=session["captcha_question"],
            )

        user: User | None = User.query.filter_by(
            email=form.email.data.strip().lower(), is_active=True
        ).first()

        if not user or not user.check_password(form.password.data):
            flash("Credenciales incorrectas.", "error")
            a, b = random.randint(1, 20), random.randint(1, 20)
            session["captcha_answer"] = a + b
            session["captcha_question"] = f"{a} + {b} = ?"
            return render_template(
                "login.html",
                form=form,
                captcha_question=session["captcha_question"],
            )

        if not user.is_admin:
            flash("No tienes permisos de administrador.", "error")
            return render_template(
                "login.html",
                form=form,
                captcha_question=session["captcha_question"],
            )

        if not current_app.config.get('AUTH_2FA_ENABLED'):
            user.last_login = datetime.now(timezone.utc)
            login_user(user, remember=False)
            session.pop("captcha_answer", None)
            session.pop("captcha_question", None)
            _log_admin("login_success")
            db.session.commit()
            return redirect(url_for("admin.dashboard"))

        # Invalidate old pending codes, generate new
        TwoFactorCode.query.filter_by(user_id=user.id).filter(
            TwoFactorCode.consumed_at.is_(None)
        ).delete(synchronize_session=False)
        code_entry = TwoFactorCode.generate(user)
        db.session.commit()

        try:
            send_2fa_email(user.email, user.name, code_entry.code,
                           current_app._get_current_object())
        except Exception as exc:
            current_app.logger.error(
                "Admin 2FA email error for %s: %s",
                user.email,
                exc,
            )

        session["admin_pending_user_id"] = user.id
        session.pop("captcha_answer", None)
        session.pop("captcha_question", None)
        return redirect(url_for("admin.verify_2fa"))

    return render_template(
        "login.html",
        form=form,
        captcha_question=session.get("captcha_question", "? + ? = ?"),
    )


# 2FA verification


@admin_bp.route("/2fa", methods=["GET", "POST"])
def verify_2fa():
    pending_id = session.get("admin_pending_user_id")
    if not pending_id:
        return redirect(url_for("admin.login"))

    form = TwoFAForm()
    if form.validate_on_submit():
        code_entry: TwoFactorCode | None = (
            TwoFactorCode.query
            .filter_by(user_id=pending_id)
            .filter(TwoFactorCode.consumed_at.is_(None))
            .order_by(TwoFactorCode.id.desc())
            .first()
        )
        if not code_entry or not code_entry.is_valid(form.code.data.strip()):
            flash("Código inválido o expirado.", "error")
            return render_template("verify_2fa.html", form=form)

        code_entry.used = True
        user: User = User.query.get(pending_id)
        user.last_login = datetime.now(timezone.utc)

        login_user(user, remember=False)
        session.pop("admin_pending_user_id", None)

        _log_admin("login_success")
        db.session.commit()

        return redirect(url_for("admin.dashboard"))

    return render_template("verify_2fa.html", form=form)


# Logout


@admin_bp.route("/logout")
@login_required
def logout():
    _log_admin("logout")
    db.session.commit()
    logout_user()
    flash("Sesión cerrada.", "success")
    return redirect(url_for("admin.login"))


# Dashboard


@admin_bp.route("/")
@admin_bp.route("/dashboard")
@login_required
@_require_admin_role
def dashboard():
    total_users = User.query.filter_by(is_active=True).count()
    total_books = Book.query.count()
    available_books = Book.query.filter(
        Book.copies.any(BookCopy.availability_status == 'disponible')
    ).count()

    recent_logs = (
        ActivityLog.query
        .order_by(ActivityLog.timestamp.desc())
        .limit(15)
        .all()
    )

    return render_template(
        "dashboard.html",
        total_users=total_users,
        total_books=total_books,
        available_books=available_books,
        recent_logs=recent_logs,
    )


# Users


@admin_bp.route("/users", methods=["GET", "POST"])
@login_required
@_require_admin_role
def users():
    form = CreateUserForm()

    if form.validate_on_submit():
        if User.query.filter_by(email=form.email.data.strip().lower()).first():
            flash("Ya existe un usuario con ese correo.", "error")
        else:
            new_user = User(
                name=form.name.data.strip(),
                email=form.email.data.strip().lower(),
                role=form.role.data,
            )
            new_user.set_password(form.password.data)
            db.session.add(new_user)
            _log_admin(
                "create_user",
                f"email={new_user.email} role={new_user.role}",
            )
            db.session.commit()
            flash(f"Usuario «{new_user.name}» creado exitosamente.", "success")
            return redirect(url_for("admin.users"))

    page = request.args.get("page", 1, type=int)
    per_page = 20
    pagination = (
        User.query
        .order_by(User.created_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )

    return render_template(
        "users.html",
        users=pagination.items,
        pagination=pagination,
        form=form,
    )


@admin_bp.route("/users/<int:user_id>/edit", methods=["GET", "POST"])
@login_required
@_require_admin_role
def edit_user(user_id: int):
    user: User = User.query.get_or_404(user_id)
    form = EditUserForm(obj=user)

    if form.validate_on_submit():
        if user.is_super_admin and not current_user.is_super_admin:
            flash("No puedes editar un super administrador.", "error")
            return redirect(url_for("admin.users"))

        user.name = form.name.data.strip()
        user.role = form.role.data

        _log_admin(
            "edit_user",
            f"user_id={user.id} name={user.name} role={user.role}",
        )
        db.session.commit()
        flash(f"Usuario «{user.name}» actualizado.", "success")
        return redirect(url_for("admin.users"))

    return render_template("edit_user.html", form=form, edit_user=user)


@admin_bp.route("/users/<int:user_id>/toggle", methods=["POST"])
@login_required
@_require_admin_role
def toggle_user(user_id: int):
    user: User = User.query.get_or_404(user_id)

    if user.id == current_user.id:
        flash("No puedes desactivar tu propia cuenta.", "error")
        return redirect(url_for("admin.users"))
    if user.is_super_admin and not current_user.is_super_admin:
        flash("No puedes desactivar a un super administrador.", "error")
        return redirect(url_for("admin.users"))

    user.is_active = not user.is_active
    action = "activate_user" if user.is_active else "deactivate_user"
    _log_admin(action, f"user_id={user.id} email={user.email}")
    db.session.commit()
    state = "activado" if user.is_active else "desactivado"
    flash(f"Usuario «{user.name}» {state}.", "success")
    return redirect(url_for("admin.users"))


# Logs


@admin_bp.route("/logs")
@login_required
@_require_super_admin
def logs():
    page = request.args.get("page", 1, type=int)
    per_page = 50
    action_filter = request.args.get("action", "").strip()
    user_filter = request.args.get("user_id", "", type=str).strip()

    q = ActivityLog.query
    if action_filter:
        q = q.filter(ActivityLog.action.ilike(f"%{action_filter}%"))
    if user_filter.isdigit():
        q = q.filter(ActivityLog.user_id == int(user_filter))

    pagination = q.order_by(ActivityLog.timestamp.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    all_users = User.query.order_by(User.name).all()

    return render_template(
        "logs.html",
        logs=pagination.items,
        pagination=pagination,
        action_filter=action_filter,
        user_filter=user_filter,
        all_users=all_users,
    )


# Books


@admin_bp.route("/books", methods=["GET", "POST"])
@login_required
@_require_admin_role
def books():
    flash(
        "La gestión de catálogo fue migrada al panel React en /admin/libros.",
        "info",
    )
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/books/<int:book_id>/edit", methods=["GET", "POST"])
@login_required
@_require_admin_role
def edit_book(book_id: int):
    Book.query.get_or_404(book_id)
    flash(
        "La edición de libros se realiza desde el panel React en "
        "/admin/libros.",
        "info",
    )
    return redirect(url_for("admin.dashboard"))


@admin_bp.route("/books/<int:book_id>/delete", methods=["POST"])
@login_required
@_require_admin_role
def delete_book(book_id: int):
    book: Book = Book.query.get_or_404(book_id)
    book.is_public = False
    _log_admin("deactivate_book", f"book_id={book.id} title={book.title}")
    db.session.commit()
    flash(f"Libro «{book.title}» desactivado del catálogo público.", "success")
    return redirect(url_for("admin.dashboard"))
