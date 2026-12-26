import aiohttp
import asyncio
from bs4 import BeautifulSoup
from utils.formatter import clean_text, validate_url, sanitize_json


async def fetch_page(url, session, max_retries=3):
    """Fetch a web page asynchronously."""
    if not validate_url(url):
        return None

    headers = {
        'User-Agent': USER_AGENTS[0],  # In production, rotate these
    }

    for attempt in range(max_retries):
        try:
            async with session.get(url, headers=headers, timeout=30) as response:
                if response.status == 200:
                    html = await response.text()
                    return BeautifulSoup(html, 'html.parser')
                else:
                    print(f"Failed to fetch {url}: Status {response.status}")
                    return None
        except aiohttp.ClientError as e:
            print(f"Attempt {attempt + 1} error for {url}: {e}")
            if attempt < max_retries - 1:
                await asyncio.sleep(2 ** attempt)  # Exponential backoff
            else:
                return None

    return None


async def extract_text(soup):
    """Extract clean text from BeautifulSoup object."""
    if soup is None:
        return ""
    # Remove script and style elements
    for script in soup(["script", "style", "nav", "footer", "header"]):
        script.decompose()
    text = soup.get_text()
    return clean_text(text)


async def extract_links(soup, base_url):
    """Extract all valid links from a page."""
    if soup is None:
        return []
    links = []
    for anchor in soup.find_all('a', href=True):
        href = anchor['href']
        # Resolve relative URLs
        from urllib.parse import urljoin
        full_url = urljoin(base_url, href)
        if validate_url(full_url):
            links.append(full_url)
    return list(set(links))  # Remove duplicates


# Export commonly used functions
__all__ = ['fetch_page', 'extract_text', 'extract_links']
