FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y netcat-openbsd

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["sh", "-c", "echo 'Waiting for database...' && until nc -z db 5432; do sleep 1; done && echo 'Database ready!' && python manage.py migrate && python manage.py runserver 0.0.0.0:8000"]
