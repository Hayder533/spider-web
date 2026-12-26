import os
from openai import OpenAI
import logging

# Setup basic logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize OpenAI client
# Assuming OPENAI_API_KEY is available in the environment variables
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class AIService:
    @staticmethod
    def summarize_event(text: str) -> str:
        """Summarizes scraped event text into a concise description."""
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an assistant that summarizes event descriptions. Keep it informative, engaging, and under 200 words."},
                    {"role": "user", "content": f"Summarize the following event:\n\n{text}"}
                ]
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"Error summarizing event: {e}")
            return text[:500] + "..."  # Fallback to truncated text

    @staticmethod
    def classify_domain(text: str) -> str:
        """Classifies the domain of an event (e.g., Tech, Music, Sports, Art)."""
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an expert at classifying events into domains. Return ONLY the category name (e.g., Technology, Music, Sports, Art, Business, Education, Food & Drink)."},
                    {"role": "user", "content": f"Classify this event into one domain:\n\n{text}"}
                ]
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"Error classifying event domain: {e}")
            return "General"
