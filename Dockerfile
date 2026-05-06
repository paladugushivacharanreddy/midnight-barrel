FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

FROM python:3.10-slim AS backend
WORKDIR /app
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt waitress
COPY backend ./backend
COPY database ./database
COPY --from=frontend-build /app/frontend/dist ./frontend-dist
WORKDIR /app/backend
EXPOSE 5000
CMD ["waitress-serve", "--host=0.0.0.0", "--port=5000", "run:app"]

