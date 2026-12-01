import re
from datetime import date

from app.errors import ValidationError

NAME_PATTERN = re.compile(r"^[A-Za-z ]+$")
CONTACT_PATTERN = re.compile(r"^03\d{9}$")


def validate_customer_name(name: str) -> str:
    clean_name = (name or "").strip()
    if not clean_name or not NAME_PATTERN.match(clean_name):
        raise ValidationError("Customer name must contain only letters and spaces.")
    return clean_name


def validate_contact(contact_details: str) -> str:
    clean_contact = (contact_details or "").strip()
    if not CONTACT_PATTERN.match(clean_contact):
        raise ValidationError(
            "Contact details must be an 11-digit number starting with '03' (e.g., 03123456789)."
        )
    return clean_contact


def parse_stay_dates(
    start_str: str, end_str: str, require_today_or_future: bool = True
) -> tuple[date, date, int]:
    if not start_str or not end_str:
        raise ValidationError("Start date and end date are required.")
    try:
        start_dt = date.fromisoformat(start_str)
        end_dt = date.fromisoformat(end_str)
    except ValueError as exc:
        raise ValidationError("Invalid date format. Please use YYYY-MM-DD.") from exc

    if require_today_or_future and start_dt < date.today():
        raise ValidationError("Start date must be today or a future date.")
    if end_dt < start_dt:
        raise ValidationError("End date cannot be before start date.")

    nights = max((end_dt - start_dt).days, 1)
    return start_dt, end_dt, nights


def parse_amenities(amenities) -> list[str]:
    if amenities is None:
        return []
    if isinstance(amenities, str):
        return [item.strip() for item in amenities.split(",") if item.strip()]
    return [str(item).strip() for item in amenities if str(item).strip()]
