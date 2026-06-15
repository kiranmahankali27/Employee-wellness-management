FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV FLASK_APP=app
ENV FLASK_ENV=production
ENV DATABASE_URL=mysql+pymysql://root:wellness_password@mysql:3306/wellness_db
ENV SECRET_KEY=docker-secret-key-change-in-production
ENV ADMIN_EMAIL=pulsepointwellnesscompany@gmail.com
ENV ADMIN_PASSWORD=Admin@123
ENV SMTP_USER=pulsepointwellnesscompany@gmail.com
ENV SMTP_PASSWORD=aofx zpto zfwf qbia
ENV SMTP_SENDER_EMAIL=pulsepointwellnesscompany@gmail.com
ENV SMTP_HOST=smtp.gmail.com
ENV SMTP_PORT=587
ENV SMTP_USE_TLS=true
ENV SMTP_SENDER_NAME=PulsePoint Wellness
ENV CONTACT_EMAIL=pulsepointwellnesscompany@gmail.com
ENV CONTACT_PHONE=+91 7995512345
ENV CONTACT_ADDRESS=Sarjapur, Bangalore, Karnataka, India
ENV FRONTEND_BASE_URL=http://localhost:4200
ENV PORT=5001

EXPOSE 5001

CMD ["python", "app.py"]
