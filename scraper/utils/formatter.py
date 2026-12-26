import re
import json
from datetime import datetime


def clean_text(text):
    """Remove extra whitespace and newlines from text."""
    if not text:
        return text
    text = re.sub(r'\s+', ' ', text)
    text = text.strip()
    return text


def parse_date(date_str, format='%Y-%m-%d'):
    """Parse a date string into a datetime object."""
    try:
        return datetime.strptime(date_str, format)
    except (ValueError, TypeError):
        return None


def format_date(date_obj, format='%Y-%m-%d'):
    """Format a datetime object into a string."""
    if isinstance(date_str, str):
        return date_obj.strftime(format)
    return datetime.now().strftime(format)


def sanitize_json(data):
    """Remove potentially dangerous characters from JSON data."""
    if isinstance(data, str):
        return re.sub(r'[<>&"\']', '', data)
    return data


def validate_url(url):
    """Basic URL validation."""
    from urllib.parse import urlparse
    try:
        result = urlparse(url)
        return all([result.scheme, result.netloc])
    except Exception:
        return False


# Common user agents for rotation
USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
]
