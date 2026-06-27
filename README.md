# Notification Service API

A robust, production-grade Notification Service backend API built with Node.js, TypeScript, and MongoDB.

## Features
- **TypeScript in Strict Mode:** Guarantees compile-time safety and prevents runtime undefined errors.
- **Layered Architecture:** Separates HTTP handling (Controllers), business logic (Services), and database interactions (Repositories).
- **MongoDB Persistence:** Stores all notifications securely with MongoDB via Mongoose schemas.
- **Robust Validation:** Uses `zod` to deeply validate payloads and automatically reject malformed requests with `400 Bad Request` messages.
- **Containerized:** Includes a multi-stage Dockerfile and Docker Compose orchestration to start both the API and a MongoDB instance seamlessly.
- **Automated Testing:** Backed by comprehensive Jest unit and integration tests with >80% coverage.

## Prerequisites
- Node.js v22+ (required for global crypto API used by MongoDB)
- Docker and Docker Compose (for containerized deployment)
- Local MongoDB instance (if running outside of Docker)

## Getting Started

### Local Setup

1. Clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Copy `.env.example` to `.env` and adjust the variables as needed.
   ```bash
   cp .env.example .env
   ```

### Running with Docker Compose (Recommended)

The easiest way to run the service alongside MongoDB is using Docker Compose.

```bash
# Build and run the containers in detached mode
docker-compose up -d --build
```
> **Note:** The API container will wait until the MongoDB container passes its health checks before starting.

### Running Locally (Without Docker)

Ensure you have a local MongoDB instance running on `localhost:27017` (or change `MONGODB_URI` in `.env`).

```bash
# Compile TypeScript to JavaScript
npm run build

# Start the application
npm start
```

## Available Scripts

- `npm start`: Starts the compiled application (`dist/server.js`).
- `npm run dev`: Starts the application in development mode with hot-reloading using `ts-node-dev`.
- `npm run build`: Compiles the TypeScript source into the `dist/` folder.
- `npm run test`: Runs the Jest test suite.
- `npm run test:coverage`: Runs the Jest test suite and generates a coverage report.

## API Documentation

### 1. Create a Notification
Simulates sending a notification and saves a record in the database.

- **URL:** `/api/notifications`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Body Example:**
  ```json
  {
    "recipient": "user@example.com",
    "type": "email",
    "subject": "Welcome to our platform!",
    "body": "Thank you for signing up."
  }
  ```
  *(Note: `subject` is required for `email`, but omitted for `sms`)*
- **Success Response:** `201 Created`
  ```json
  {
    "recipient": "user@example.com",
    "type": "email",
    "subject": "Welcome to our platform!",
    "body": "Thank you for signing up.",
    "status": "sent",
    "createdAt": "2023-10-01T12:00:00.000Z",
    "id": "65195e5b8e9b4..."
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: If validation fails (missing fields, invalid types).
  - `500 Internal Server Error`: For database or processing failures.

### 2. Get Notifications
Retrieves a paginated list of sent notifications, ordered by descending creation time.

- **URL:** `/api/notifications`
- **Method:** `GET`
- **Query Parameters:**
  - `page` (optional): Page number, defaults to 1.
  - `limit` (optional): Number of items per page, defaults to 10.
- **Success Response:** `200 OK`
  ```json
  {
    "data": [
      {
        "recipient": "user@example.com",
        "type": "email",
        "subject": "Welcome to our platform!",
        "body": "Thank you for signing up.",
        "status": "sent",
        "createdAt": "2023-10-01T12:00:00.000Z",
        "id": "65195e5b8e9b4..."
      }
    ],
    "totalItems": 1,
    "totalPages": 1,
    "currentPage": 1
  }
  ```
