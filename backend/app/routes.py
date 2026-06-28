from datetime import date as date_today
from datetime import datetime, timedelta
import os
import secrets
import smtplib
from email.message import EmailMessage
from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash
from app import db
from app.models import (
    EventRegistration,
    PasswordResetToken,
    User,
    UserPreference,
    WellnessChallenge,
    WellnessEvent,
    WellnessProgram,
)

api_bp = Blueprint('api', __name__)

ALLOWED_CATEGORIES = {
    'Mental Health',
    'Fitness',
    'Nutrition',
    'Stress Management',
}


def _admin_email() -> str:
    return os.getenv('ADMIN_EMAIL', 'admin@pulsepointwellness.local').strip().lower()


def _admin_password() -> str:
    # Read directly from .env at request time so password changes take effect without restart
    env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
    env_path = os.path.abspath(env_path)
    if os.path.exists(env_path):
        with open(env_path, 'r', encoding='utf-8') as f:
            for raw_line in f:
                line = raw_line.strip()
                if not line or line.startswith('#') or '=' not in line:
                    continue
                key, value = line.split('=', 1)
                if key.strip() == 'ADMIN_PASSWORD':
                    return value.strip().strip('"').strip("'")
    return os.getenv('ADMIN_PASSWORD', 'Admin@12345')


def _contact_email() -> str:
    return os.getenv('CONTACT_EMAIL', 'support@pulsepointwellness.local').strip().lower()


def _contact_phone() -> str:
    return os.getenv('CONTACT_PHONE', '+91 7995512345').strip()


def _contact_address() -> str:
    return os.getenv('CONTACT_ADDRESS', 'Sarjapur, Bangalore, Karnataka, India').strip()


def _send_registration_email(user: User, event: WellnessEvent, registered_at: str) -> bool:
    smtp_host = os.getenv('SMTP_HOST', '').strip()
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER', '').strip()
    smtp_password = os.getenv('SMTP_PASSWORD', '').strip()
    sender_email = os.getenv('SMTP_SENDER_EMAIL', smtp_user).strip()
    sender_name = os.getenv('SMTP_SENDER_NAME', 'PulsePoint Wellness').strip()
    use_tls = os.getenv('SMTP_USE_TLS', 'true').strip().lower() == 'true'

    if not smtp_host or not smtp_user or not smtp_password or not sender_email:
        # Mail configuration missing; skip sending without failing registration.
        return False

    msg = EmailMessage()
    msg['Subject'] = f"Registration Confirmed: {event.title}"
    msg['From'] = f"{sender_name} <{sender_email}>"
    msg['To'] = user.email
    msg.set_content(
        f"Hello {user.name},\n\n"
        f"Your registration is confirmed.\n\n"
        f"Event: {event.title}\n"
        f"Mode: {event.mode}\n"
        f"Event Date: {event.date}\n"
        f"Registered On: {registered_at}\n\n"
        "Thank you,\n"
        "PulsePoint Wellness Team"
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            if use_tls:
                server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _build_reset_link(token: str) -> str:
    frontend_base_url = os.getenv('FRONTEND_BASE_URL', 'http://localhost:4200').rstrip('/')
    return f"{frontend_base_url}/reset-password?token={token}"


def _send_password_reset_email(user: User, token: str) -> bool:
    smtp_host = os.getenv('SMTP_HOST', '').strip()
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER', '').strip()
    smtp_password = os.getenv('SMTP_PASSWORD', '').strip()
    sender_email = os.getenv('SMTP_SENDER_EMAIL', smtp_user).strip()
    sender_name = os.getenv('SMTP_SENDER_NAME', 'PulsePoint Wellness').strip()
    use_tls = os.getenv('SMTP_USE_TLS', 'true').strip().lower() == 'true'

    if not smtp_host or not smtp_user or not smtp_password or not sender_email:
        return False

    reset_link = _build_reset_link(token)
    msg = EmailMessage()
    msg['Subject'] = 'Reset your PulsePoint Wellness password'
    msg['From'] = f"{sender_name} <{sender_email}>"
    msg['To'] = user.email
    msg.set_content(
        f"Hello {user.name},\n\n"
        "We received a request to reset your password.\n"
        f"Use this link to set a new password: {reset_link}\n\n"
        "This link expires in 30 minutes.\n"
        "If you did not request this, you can ignore this message.\n\n"
        "PulsePoint Wellness Team"
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            if use_tls:
                server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _send_welcome_email(user: User) -> bool:
    smtp_host = os.getenv('SMTP_HOST', '').strip()
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER', '').strip()
    smtp_password = os.getenv('SMTP_PASSWORD', '').strip()
    sender_email = os.getenv('SMTP_SENDER_EMAIL', smtp_user).strip()
    sender_name = os.getenv('SMTP_SENDER_NAME', 'PulsePoint Wellness').strip()
    use_tls = os.getenv('SMTP_USE_TLS', 'true').strip().lower() == 'true'

    if not smtp_host or not smtp_user or not smtp_password or not sender_email:
        return False

    msg = EmailMessage()
    msg['Subject'] = 'Welcome to PulsePoint Wellness'
    msg['From'] = f"{sender_name} <{sender_email}>"
    msg['To'] = user.email
    msg.set_content(
        f"Hello {user.name},\n\n"
        "Welcome to PulsePoint Wellness. Your account has been created successfully.\n"
        "You can now log in and explore wellness programs, events, and challenges.\n\n"
        "Thanks for joining us,\n"
        "PulsePoint Wellness Team"
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            if use_tls:
                server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _send_contact_email(name: str, email: str, subject: str, message: str) -> bool:
    smtp_host = os.getenv('SMTP_HOST', '').strip()
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER', '').strip()
    smtp_password = os.getenv('SMTP_PASSWORD', '').strip()
    sender_email = os.getenv('SMTP_SENDER_EMAIL', smtp_user).strip()
    sender_name = os.getenv('SMTP_SENDER_NAME', 'PulsePoint Wellness').strip()
    use_tls = os.getenv('SMTP_USE_TLS', 'true').strip().lower() == 'true'
    contact_email = _contact_email()

    if not smtp_host or not smtp_user or not smtp_password or not sender_email or not contact_email:
        return False

    msg = EmailMessage()
    msg['Subject'] = f"Employee Contact: {subject}"
    msg['From'] = f"{sender_name} <{sender_email}>"
    msg['To'] = contact_email
    msg['Reply-To'] = email
    msg.set_content(
        f"A new contact request was submitted from the employee portal.\n\n"
        f"Name: {name}\n"
        f"Email: {email}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message}\n"
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            if use_tls:
                server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _event_to_categories(event_title: str) -> list[str]:
    title = event_title.lower()
    categories: list[str] = []
    if any(k in title for k in ['mental', 'mind', 'stress', 'meditation']):
        categories.append('Mental Health')
    if any(k in title for k in ['yoga', 'fitness', 'workout']):
        categories.append('Fitness')
    if any(k in title for k in ['nutrition', 'food', 'diet']):
        categories.append('Nutrition')
    if 'stress' in title:
        categories.append('Stress Management')
    return categories


@api_bp.post('/auth/register')
def register():
    payload = request.get_json() or {}
    name = payload.get('name', '').strip()
    email = payload.get('email', '').strip().lower()
    password = payload.get('password', '')
    preferred_category = payload.get('preferredCategory', '').strip()

    if not name or not email or len(password) < 8:
        return jsonify({'message': 'Invalid payload'}), 400

    if email == _admin_email():
        return jsonify({'message': 'Email is reserved'}), 409

    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already exists'}), 409

    user = User(name=name, email=email, password_hash=generate_password_hash(password))
    db.session.add(user)
    db.session.commit()

    if preferred_category in ALLOWED_CATEGORIES:
        pref = UserPreference(user_id=user.id, preferred_category=preferred_category)
        db.session.add(pref)
        db.session.commit()

    welcome_email_sent = _send_welcome_email(user)
    return jsonify({'message': 'Registration successful', 'welcome_email_sent': welcome_email_sent}), 201


@api_bp.post('/auth/forgot-password')
def forgot_password():
    payload = request.get_json() or {}
    email = payload.get('email', '').strip().lower()

    if not email:
        return jsonify({'message': 'If that email exists, a reset link has been sent.', 'email_sent': False}), 200

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'If that email exists, a reset link has been sent.', 'email_sent': False}), 200

    token = secrets.token_urlsafe(32)
    expires_at = int((datetime.utcnow() + timedelta(minutes=30)).timestamp())
    reset = PasswordResetToken(user_id=user.id, token=token, expires_at_epoch=expires_at, used=False)
    db.session.add(reset)
    db.session.commit()

    email_sent = _send_password_reset_email(user, token)
    response = {
        'message': 'If that email exists, a reset link has been sent.',
        'email_sent': email_sent,
    }

    show_dev_link = os.getenv('SHOW_RESET_LINK_IN_API', 'false').strip().lower() == 'true'
    if show_dev_link and not email_sent:
        response['reset_link'] = _build_reset_link(token)

    return jsonify(response), 200


@api_bp.post('/auth/reset-password')
def reset_password():
    payload = request.get_json() or {}
    token = payload.get('token', '').strip()
    new_password = payload.get('password', '')

    if len(new_password) < 8:
        return jsonify({'message': 'Password must be at least 8 characters'}), 400

    reset = PasswordResetToken.query.filter_by(token=token, used=False).first()
    if not reset or reset.expires_at_epoch < int(datetime.utcnow().timestamp()):
        return jsonify({'message': 'Invalid or expired reset token'}), 400

    user = db.session.get(User, reset.user_id)
    if not user:
        return jsonify({'message': 'Invalid reset request'}), 400

    user.password_hash = generate_password_hash(new_password)
    reset.used = True
    db.session.commit()
    return jsonify({'message': 'Password has been reset successfully'}), 200


@api_bp.post('/auth/login')
def login():
    payload = request.get_json() or {}
    email = payload.get('email', '').strip().lower()
    password = payload.get('password', '')

    if email == _admin_email() and password == _admin_password():
        return jsonify({'token': 'admin-mock-jwt-token', 'name': 'System Admin', 'role': 'admin'})

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'message': 'Invalid credentials'}), 401

    return jsonify({'token': 'mock-jwt-token', 'name': user.name, 'role': 'employee'})


@api_bp.post('/contact')
def contact():
    payload = request.get_json() or {}
    name = payload.get('name', '').strip()
    email = payload.get('email', '').strip().lower()
    subject = payload.get('subject', '').strip()
    message = payload.get('message', '').strip()

    if not name or not email or not subject or len(message) < 10:
        return jsonify({'message': 'Invalid payload'}), 400

    message_sent = _send_contact_email(name, email, subject, message)
    if not message_sent:
        return jsonify({'message': 'Message could not be sent right now.', 'message_sent': False}), 500

    return jsonify({'message': 'Message sent successfully.', 'message_sent': True}), 200


@api_bp.get('/programs')
def programs():
    items = WellnessProgram.query.all()
    return jsonify([
        {
            'id': item.id,
            'title': item.title,
            'category': item.category,
            'description': item.description,
            'level': item.level
        }
        for item in items
    ])


@api_bp.get('/recommendations')
def recommendations():
    email = request.args.get('email', '').strip().lower()
    items = WellnessProgram.query.all()

    user = User.query.filter_by(email=email).first() if email else None
    if not user:
        items = WellnessProgram.query.filter(WellnessProgram.level.in_(['Beginner', 'Intermediate'])).limit(3).all()
    else:
        pref = UserPreference.query.filter_by(user_id=user.id).first()
        preferred_category = pref.preferred_category if pref else ''

        regs = EventRegistration.query.filter_by(user_id=user.id).all()
        engaged_categories: set[str] = set()
        for reg in regs:
            ev = db.session.get(WellnessEvent, reg.event_id)
            if ev:
                engaged_categories.update(_event_to_categories(ev.title))

        scored = []
        for item in items:
            score = 0
            if item.level in ['Beginner', 'Intermediate']:
                score += 1
            if item.category in engaged_categories:
                score += 2
            if preferred_category and item.category == preferred_category:
                score += 4
            scored.append((score, item.id, item))

        scored.sort(key=lambda x: (-x[0], x[1]))
        items = [x[2] for x in scored[:3]]

    return jsonify([
        {
            'id': item.id,
            'title': item.title,
            'category': item.category,
            'description': item.description,
            'level': item.level
        }
        for item in items
    ])


@api_bp.get('/challenges')
def challenges():
    items = WellnessChallenge.query.all()
    return jsonify([
        {
            'id': item.id,
            'title': item.title,
            'reward': item.reward,
            'progress': item.progress
        }
        for item in items
    ])


@api_bp.get('/events')
def events():
    email = request.args.get('email', '').strip().lower()
    user = User.query.filter_by(email=email).first() if email else None
    items = WellnessEvent.query.all()
    result = []
    for item in items:
        reg_count = EventRegistration.query.filter_by(event_id=item.id).count()
        is_registered = False
        if user:
            is_registered = EventRegistration.query.filter_by(
                user_id=user.id, event_id=item.id).first() is not None
        result.append({
            'id': item.id,
            'title': item.title,
            'mode': item.mode,
            'date': item.date,
            'registered_count': reg_count,
            'is_registered': is_registered
        })
    return jsonify(result)


@api_bp.post('/events/<int:event_id>/register')
def register_event(event_id: int):
    payload = request.get_json() or {}
    email = payload.get('email', '').strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'message': 'User not found'}), 404
    event = db.session.get(WellnessEvent, event_id)
    if not event:
        return jsonify({'message': 'Event not found'}), 404
    if EventRegistration.query.filter_by(user_id=user.id, event_id=event_id).first():
        return jsonify({'message': 'Already registered'}), 409
    reg = EventRegistration(
        user_id=user.id,
        event_id=event_id,
        registered_at=str(date_today.today())
    )
    db.session.add(reg)
    db.session.commit()

    mail_sent = _send_registration_email(user, event, reg.registered_at)
    return jsonify({'message': 'Registered successfully', 'email_sent': mail_sent}), 201


@api_bp.get('/events/my-registrations')
def my_registrations():
    email = request.args.get('email', '').strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify([])
    regs = EventRegistration.query.filter_by(user_id=user.id).all()
    result = []
    for reg in regs:
        ev = db.session.get(WellnessEvent, reg.event_id)
        if ev:
            result.append({
                'id': ev.id, 'title': ev.title,
                'mode': ev.mode, 'date': ev.date,
                'registered_at': reg.registered_at
            })
    return jsonify(result)


@api_bp.get('/admin/registrations')
def admin_registrations():
    email = request.args.get('email', '').strip().lower()
    if email != _admin_email():
        return jsonify({'message': 'Admin access required'}), 403

    regs = EventRegistration.query.order_by(EventRegistration.id.desc()).all()
    result = []
    for reg in regs:
        user = db.session.get(User, reg.user_id)
        event = db.session.get(WellnessEvent, reg.event_id)
        if not user or not event:
            continue
        result.append({
            'registration_id': reg.id,
            'user_name': user.name,
            'user_email': user.email,
            'event_id': event.id,
            'event_title': event.title,
            'event_mode': event.mode,
            'event_date': event.date,
            'registered_at': reg.registered_at
        })
    return jsonify(result)


@api_bp.get('/admin/users')
def admin_users():
    email = request.args.get('email', '').strip().lower()
    if email != _admin_email():
        return jsonify({'message': 'Admin access required'}), 403

    users = User.query.order_by(User.id).all()
    result = []
    for u in users:
        pref = UserPreference.query.filter_by(user_id=u.id).first()
        reg_count = EventRegistration.query.filter_by(user_id=u.id).count()
        result.append({
            'id': u.id,
            'name': u.name,
            'email': u.email,
            'preferred_category': pref.preferred_category if pref else '—',
            'event_registrations': reg_count,
        })
    return jsonify(result)

