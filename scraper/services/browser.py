import os
import logging
from typing import Optional, Dict, Any
from selenium import webdriver
from selenium.webdriver.edge.options import Options as EdgeOptions
from selenium.webdriver.edge.service import Service as EdgeService
from playwright.async_api import async_playwright, Browser as PlaywrightBrowser, Page as PlaywrightPage

logger = logging.getLogger(__name__)

class BrowserManager:
    """
    Manages browser instances for scraping tasks, supporting both
    Selenium (Edge) and Playwright (Async).
    """

    def __init__(self, headless: bool = True):
        self.headless = headless
        self._playwright = None
        self._browser: Optional[PlaywrightBrowser] = None

    def get_selenium_edge_driver(self, options_dict: Optional[Dict[str, Any]] = None) -> webdriver.Edge:
        """
        Initializes and returns a configured Selenium Edge WebDriver.
        """
        try:
            edge_options = EdgeOptions()
            if self.headless:
                edge_options.add_argument("--headless=new")
                edge_options.add_argument("--disable-gpu")

            edge_options.add_argument("--no-sandbox")
            edge_options.add_argument("--disable-dev-shm-usage")
            edge_options.add_argument("--disable-blink-features=AutomationControlled")
            edge_options.add_argument("window-size=1920,1080")

            if options_dict:
                for key, value in options_dict.items():
                    if key == "user_agent":
                        edge_options.add_argument(f"user-agent={value}")
                    elif key == "proxy":
                        edge_options.add_argument(f"--proxy-server={value}")

            driver = webdriver.Edge(options=edge_options)
            logger.info("Selenium Edge WebDriver initialized successfully.")
            return driver
        except Exception as e:
            logger.error(f"Failed to initialize Selenium Edge WebDriver: {e}")
            raise

    async def init_playwright(self) -> PlaywrightBrowser:
        """
        Initializes the Playwright async browser instance if not already running.
        """
        if not self._browser:
            try:
                self._playwright = await async_playwright().start()
                self._browser = await self._playwright.chromium.launch(
                    headless=self.headless,
                    args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-blink-features=AutomationControlled"]
                )
                logger.info("Playwright Chromium browser initialized successfully.")
            except Exception as e:
                logger.error(f"Failed to initialize Playwright browser: {e}")
                raise
        return self._browser

    async def new_playwright_page(self, user_agent: Optional[str] = None) -> PlaywrightPage:
        """
        Creates a new Playwright browser context and page with optional settings.
        """
        browser = await self.init_playwright()
        context_args = {}
        if user_agent:
            context_args["user_agent"] = user_agent

        context = await browser.new_context(**context_args)
        page = await context.new_page()
        return page

    async def close_playwright(self):
        """
        Closes the Playwright browser and stops the playwright instance.
        """
        try:
            if self._browser:
                await self._browser.close()
                self._browser = None
            if self._playwright:
                await self._playwright.stop()
                self._playwright = None
            logger.info("Playwright closed successfully.")
        except Exception as e:
            logger.error(f"Error while closing Playwright: {e}")
