import asyncio
from selenium.webdriver.common.by import By

from services.web import fetch_page, extract_text, extract_links
from services.edge_driver import create_edge_driver, wait_for_element, safe_find_element, scroll_to_bottom, extract_page_data, EdgeDriverContext, EDGE_LOCATORS, USER_AGENTS
from utils.formatter import sanitize_json


async def scrape_website(url, max_depth=2, delay=2):
    """Scrape a website up to a specified depth."""
    visited = set()
    to_visit = [(url, 0)]
    results = []

    async with aiohttp.ClientSession() as session:
        while to_visit:
            current_url, depth = to_visit.pop(0)

            if current_url in visited or depth > max_depth:
                continue

            visited.add(current_url)
            print(f"Scraping: {current_url} (depth {depth})")

            soup = await fetch_page(current_url, session)
            if soup is None:
                continue

            # Extract text content
            text = await extract_text(soup)
            results.append({
                'url': current_url,
                'text': text,
                'depth': depth
            })

            # Extract links for deeper crawling
            if depth < max_depth:
                links = await extract_links(soup, current_url)
                for link in links:
                    if link not in visited:
                        to_visit.append((link, depth + 1))
                        await asyncio.sleep(delay)  # Respectful crawling

    return results


def run_scrape(url, max_depth=2, delay=2):
    """Synchronous wrapper for scrape_website."""
    return asyncio.run(scrape_website(url, max_depth, delay))


# Specific scraper functions for common sites

async def scrape_blog(url, session):
    """Scrape a blog post page."""
    soup = await fetch_page(url, session)
    if soup is None:
        return None

    # Try to find the main content area
    content = soup.find('article') or soup.find('main') or soup.find('div', class_='content')
    if content:
        text = extract_text(soup)
        return {
            'url': url,
            'title': soup.find('title').get_text() if soup.find('title') else '',
            'text': text
        }

    return {
        'url': url,
        'title': '',
        'text': extract_text(soup)
    }


async def scrape_product(url, session):
    """Scrape an e-commerce product page."""
    soup = await fetch_page(url, session)
    if soup is None:
        return None

    product = {
        'url': url,
        'title': '',
        'price': '',
        'description': '',
        'specifications': {}
    }

    # Try common selectors for product info
    title_elem = soup.find('h1') or soup.find('meta', property='og:title')
    if title_elem:
        if title_elem.name == 'meta':
            product['title'] = title_elem.get('content', '')
        else:
            product['title'] = title_elem.get_text(strip=True)

    price_elem = soup.find('span', class_='price') or soup.find('meta', itemprop='price')
    if price_elem:
        if price_elem.name == 'meta':
            product['price'] = price_elem.get('content', '')
        else:
            product['price'] = price_elem.get_text(strip=True)

    desc_elem = soup.find('meta', itemprop='description')
    if desc_elem:
        product['description'] = desc_elem.get('content', '')

    return product


# Edge/Selenium specific scraper functions

def scrape_website_with_edge(url, headless=True, scroll=False):
    """Scrape a website using Microsoft Edge and Selenium."""
    with EdgeDriverContext(headless=headless) as driver:
        try:
            driver.get(url)

            if scroll:
                scroll_to_bottom(driver)

            page_data = extract_page_data(driver)
            return page_data
        except Exception as e:
            print(f"Error scraping with Edge: {e}")
            return None


def scrape_blog_with_edge(url, headless=True):
    """Scrape a blog post using Microsoft Edge."""
    with EdgeDriverContext(headless=headless) as driver:
        try:
            driver.get(url)

            title_element = safe_find_element(driver, By.TAG_NAME, "h1")
            title = title_element.text if title_element else driver.title

            content_element = safe_find_element(driver, By.TAG_NAME, "main") or \
                             safe_find_element(driver, By.TAG_NAME, "article") or \
                             safe_find_element(driver, By.TAG_NAME, "body")

            return {
                "url": url,
                "title": title,
                "text": content_element.text
            }
        except Exception as e:
            print(f"Error scraping blog with Edge: {e}")
            return None


def scrape_product_with_edge(url, headless=True):
    """Scrape a product page using Microsoft Edge."""
    with EdgeDriverContext(headless=headless) as driver:
        try:
            driver.get(url)

            product = {
                "url": url,
                "title": "",
                "price": "",
                "description": "",
                "specifications": {}
            }

            # Try common selectors
            title_el = safe_find_element(driver, By.TAG_NAME, "h1")
            if title_el:
                product["title"] = title_el.text

            price_el = safe_find_element(driver, By.CSS_SELECTOR, ".price")
            if price_el:
                product["price"] = price_el.text

            return product
        except Exception as e:
            print(f"Error scraping product with Edge: {e}")
            return None


# Export functions
__all__ = ['scrape_website', 'scrape_blog', 'scrape_product', 'run_scrape',
           'scrape_website_with_edge', 'scrape_blog_with_edge', 'scrape_product_with_edge']

