"""
HTML parsing utilities using BeautifulSoup for event extraction from scraped web pages.
"""

import re
from datetime import datetime
from typing import Any, Dict, List, Optional
from bs4ardo import BeautifulSoup, Tag
from scraper.utils.dates import parse_date


class EventParser:
    """Parser for extracting structured event data from HTML content."""

    @staticmethod
    def parse_html(html_content: str) -> BeautifulSoup:
        """Parse HTML content using BeautifulSoup."""
        return BeautifulSoup(html_content, "html.parser")

    @staticmethod
    def extract_text(element: Optional[Tag]) -> str:
        """Extract and clean text from a BeautifulSoup element."""
        if not element:
            return ""
        return element.get_text(separator=" ", strip=True)

    @classmethod
    def parse_events(
        cls, html_content: str, selectors: Optional[Dict[str, str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Extract a list of events from HTML content based on CSS selectors.

        Args:
            html_content: Raw HTML string.
            selectors: Dictionary containing CSS selectors for event fields:
                       - container: selector for individual event blocks
                       - title: selector for event title
                       - date: selector for event date
                       - location: selector for event location
                       - description: selector for event description
                       - url: selector for event link

        Returns:
            List of dictionaries representing extracted events.
        """
        soup = cls.parse_html(html_content)
        events = []

        if not selectors:
            selectors = cls._default_selectors()

        container_selector = selectors.get("container", ".event-item, article, .event-card")
        containers = soup.select(container_selector)

        # Fallback if no specific containers found
        if not containers:
            containers = [soup]

        for container in containers:
            event = cls._extract_single_event(container, selectors)
            if event and event.get("title"):
                events.append(event)

        return events

    @staticmethod
    def _default_selectors() -> Dict[str, str]:
        return {
            "container": ".event, .event-item, article, .card, [itemtype*='Event']",
            "title": "h1, h2, h3, .title, .event-title, a[title]",
            "date": ".date, .time, time, .event-date",
            "location": ".location, .venue, .address, .event-location",
            "description": ".description, .summary, .content, p",
            "url": "a[href]",
        }

    @classmethod
    def _extract_single_event(cls, container: Tag, selectors: Dict[str, str]) -> Dict[str, Any]:
        """Extract a single event dictionary from a container element."""
        title_el = container.select_one(selectors.get("title", "h2"))
        date_el = container.select_one(selectors.get("date", "time"))
        location_el = container.select_one(selectors.get("location", ".location"))
        desc_el = container.select_one(selectors.get("description", ".description"))
        url_el = container.select_one(selectors.get("url", "a"))

        title = cls.extract_text(title_el)
        if not title and url_el:
            title = cls.extract_text(url_el)

        date_str = cls.extract_text(date_el)
        if date_el and date_el.has_attr("datetime"):
            date_str = date_el["datetime"]

        url = ""
        if url_el and url_el.has_attr("href"):
            url = url_el["href"]

        return {
            "title": title,
            "raw_date": date_str,
            "parsed_date": parse_date(date_str) if date_str else None,
            "location": cls.extract_text(location_el),
            "description": cls.extract_text(desc_el),
            "url": url,
        }
