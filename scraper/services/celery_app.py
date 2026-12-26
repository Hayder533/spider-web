from celery import Celery
import os

# Celery configuration
celery_app = Celery(
    'spider-web',
    broker=os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0'),
    backend=os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')
)

# Optional configuration
celery_app.conf.update(
    task_serializer='json',
    result_serializer='json',
    accept_content=['application/json'],
    timezone=os.getenv('CELERY_TIMEZONE', 'UTC'),
    enable_utc=True,
)

# Automatic discovery of tasks
celery_app.autodiscover_tasks(['scraper.tasks'])


@celery_app.task(bind=True)
def debug_task(self):
    print(f'Celery task request: {self.request!r}')
