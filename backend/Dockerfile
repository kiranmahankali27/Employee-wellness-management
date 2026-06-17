FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV FLASK_APP=app
ENV FLASK_ENV=production
ENV DATABASE_URL=mysql+pymysql://wellness_user:Test1234@mysql:3306/wellness_db
ENV SECRET_KEY=change-me-in-production
ENV ADMIN_EMAIL=pulsepointwellnesscompany@gmail.com
ENV ADMIN_PASSWORD=Admin@123
ENV SMTP_HOST=smtp.gmail.com
ENV SMTP_PORT=587
ENV SMTP_USE_TLS=true
ENV SMTP_SENDER_NAME=PulsePoint Wellness
ENV FRONTEND_BASE_URL=http://localhost:3000
ENV PORT=5001
ENV SHOW_RESET_LINK_IN_API=false

EXPOSE 5001

CMD ["python", "app.py"]
