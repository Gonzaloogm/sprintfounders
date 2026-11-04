# Multi-stage Dockerfile for Enterprise Builder 2.0

# --- Backend Stage ---
FROM python:3.11-slim as backend
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./backend /app
ENV PYTHONPATH=/app
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

# --- Frontend Stage ---
FROM node:20-slim as frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install
COPY ./frontend .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
