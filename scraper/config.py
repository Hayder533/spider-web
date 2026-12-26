import os

# Scraper configuration
REQUEST_DELAY = float(os.getenv('REQUEST_DELAY', '2'))
MAX_RETRIES = int(os.getenv('MAX_RETRIES', '3'))
TIMEOUT = int(os.getenv('TIMEOUT', '30'))

# Target configuration
TARGET_URL = os.getenv('TARGET_URL', 'https://example.com')

# MongoDB configuration
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/spider-web')

# Selenium/Edge configuration
EDGE_HEADLESS = os.getenv('EDGE_HEADLESS', 'true').lower() == 'true'
EDGE_TIMEOUT = int(os.getenv('EDGE_TIMEOUT', '30'))
