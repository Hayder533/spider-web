from selenium import webdriver
from selenium.webdriver.edge.service import Service as EdgeService
from selenium.webdriver.edge.options import Options as EdgeOptions
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, WebDriverException
import time
import os


def create_edge_driver(headless=True):
    """
    Create a Microsoft Edge WebDriver instance.

    Args:
        headless: If True, runs Edge in background without UI

    Returns:
        Edge WebDriver instance
    """
    edge_options = EdgeOptions()

    if headless:
        edge_options.add_argument("--headless")

    # Common options for stability and performance
    edge_options.add_argument("--no-sandbox")
    edge_options.add_argument("--disable-dev-shm-usage")
    edge_options.add_argument("--disable-gpu")
    edge_options.add_argument("--window-size=1920,1080")
    edge_options.add_argument("--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

    # Try to use webdriver-manager for automatic driver management
    try:
        from webdriver_manager.microsoft import EdgeChromiumDriverManager
        service = EdgeService(EdgeChromianDriverManager().install())
    except ImportError:
        # Fall back to assuming msedgedriver is in PATH
        service = EdgeService()

    driver = webdriver.Edge(service=service, options=edge_options)
    return driver


def wait_for_element(driver, by, value, timeout=10):
    """
    Wait for an element to be present and visible.

    Args:
        driver: WebDriver instance
        by: Locator strategy (By.ID, By.XPATH, etc.)
        value: Locator value
        timeout: Maximum wait time in seconds

    Returns:
        WebElement if found, None otherwise
    """
    try:
        wait = WebDriverWait(driver, timeout)
        element = wait.until(EC.presence_of_element_located((by, value)))
        return element
    except TimeoutException:
        print(f"Timeout waiting for element: {by}={value}")
        return None


def safe_find_element(driver, by, value, timeout=10):
    """
    Safely find an element with error handling.

    Args:
        driver: WebDriver instance
        by: Locator strategy
        value: Locator value
        timeout: Wait timeout

    Returns:
        WebElement or None
    """
    try:
        return wait_for_element(driver, by, value, timeout)
    except WebDriverException as e:
        print(f"WebDriver error: {e}")
        return None


def scroll_to_bottom(driver, pause_time=2, max_attempts=10):
    """
    Scroll to the bottom of the page to load dynamic content.

    Args:
        driver: WebDriver instance
        pause_time: Seconds to wait between scrolls
        max_attempts: Maximum number of scroll attempts
    """
    last_height = driver.execute_script("return document.body.scrollHeight")
    attempts = 0

    while attempts < max_attempts:
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(pause_time)

        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            break
        last_height = new_height
        attempts += 1


def extract_page_data(driver):
    """
    Extract common page data from the current page.

    Args:
        driver: WebDriver instance

    Returns:
        Dict with page data
    """
    try:
        title = driver.title

        # Try to get main content
        body = driver.find_element(By.TAG_NAME, "body")
        text_content = body.text[:500] + "..." if len(body.text) > 500 else body.text

        # Get all links
        links = driver.find_elements(By.TAG_NAME, "a")
        link_count = len(links)

        return {
            "title": title,
            "text_snippet": text_content,
            "link_count": link_count,
            "url": driver.current_url
        }
    except Exception as e:
        print(f"Error extracting page data: {e}")
        return None


# Context manager for Edge driver usage
class EdgeDriverContext:
    """Context manager for Edge WebDriver to ensure proper cleanup."""

    def __init__(self, headless=True):
        self.driver = None
        self.headless = headless

    def __enter__(self):
        self.driver = create_edge_driver(headless=self.headless)
        return self.driver

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.driver:
            try:
                self.driver.quit()
            except:
                pass
        return False


# Common Edge locators and utilities
EDGE_LOCATORS = {
    "search_box": (By.NAME, "q"),
    "search_button": (By.CSS_SELECTOR, "button[type='submit']"),
    "result_items": (By.CSS_SELECTOR, ".search-result"),
    "next_page": (By.XPATH, "//a[contains(text(), 'Next') or contains(@aria-label, 'Next')]")
}

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0",
]

__all__ = [
    'create_edge_driver',
    'wait_for_element',
    'safe_find_element',
    'scroll_to_bottom',
    'extract_page_data',
    'EdgeDriverContext',
    'EDGE_LOCATORS',
    'USER_AGENTS'
]
