import dateparser
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

def parse_to_iso(date_string, settings=None):
    """
    Parses various date string formats into an ISO 8601 formatted string.

    :param date_string: The date string to parse.
    :param settings: Optional dictionary of settings for dateparser.
    :return: ISO 8601 string or None if parsing fails.
    """
    if not date_string:
        return None

    if settings is None:
        settings = {'PREFER_DATES_FROM': 'future', 'RELATIVE_BASE': datetime.now()}

    try:
        parsed_date = dateparser.parse(date_string, settings=settings)
        if parsed_date:
            return parsed_date.isoformat()
    except Exception as e:
        logger.error(f"Error parsing date string '{date_string}': {e}")

    return None

def normalize_date(date_input):
    """
    Ensures a date is in a consistent format for storage/API.
    """
    if isinstance(date_input, datetime):
        return date_input.isoformat()
    if isinstance(date_input, str):
        return parse_to_iso(date_input)
    return None
