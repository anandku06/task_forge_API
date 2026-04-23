# TaskForge API

A lightweight task management API built with **Bun**, **Hono**, **SQLite**, and **JWT authentication**.

TaskForge is a simple backend project focused on the fundamentals done well: user registration, secure login, protected task operations, and role-aware access control. It is intentionally small, easy to run locally, and a solid foundation for learning or extending into a larger service.

## Why TaskForge?

- Fast runtime with Bun
- Clean HTTP API built on Hono
- Local SQLite database for zero-friction setup
- JWT-based authentication for protected routes
- Basic role-based access control with `admin` and `user`
- Straightforward codebase that is easy to understand and extend

## Tech Stack

- Runtime: `Bun`
- Framework: `Hono`
- Database: `SQLite` via `bun:sqlite`
- Validation: `Zod` with `@hono/zod-validator`
- Auth: `JWT`

## Features

- Register a new user
- Log in and receive a JWT token
- Create a task linked to the authenticated user
- Fetch all tasks as an admin
- Fetch a single task by ID for the owning user
- Update a task owned by the authenticated user
- Delete a task owned by the authenticated user
- Test database connectivity with a health-style route

## Project Structure

```text
taskCrud_API/
|-- src/
|   |-- controllers/
|   |-- database/
|   |-- schema/
|   |-- types/
|   `-- index.ts
|-- package.json
|-- tasksAPI.sqlite
`-- README.md
```

## Getting Started

### Prerequisites

- `Bun` installed on your machine

Install Bun if needed:

```bash
powershell -c "irm bun.sh/install.ps1 | iex"
```

### Installation

```bash
bun install
```

### Environment Variables

Create a `.env` file in the project root:

```env
JWT_SECRET=your_super_secret_key
```

## Run the Project

```bash
bun run dev
```

The server runs from:

```text
src/index.ts
```

By default, Bun commonly serves local apps on `http://localhost:3000` unless configured otherwise in your runtime environment.

## API Overview

### Public Routes

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Welcome message |
| `POST` | `/register` | Register a new user |
| `POST` | `/login` | Authenticate a user and return a JWT |
| `GET` | `/db-test` | Check SQLite database connectivity |

### Protected Routes

Send the JWT in the `Authorization` header:

```http
Authorization: Bearer <your_token>
```

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/create-task` | Authenticated users |
| `GET` | `/get-tasks` | Admin only |
| `GET` | `/get-task/:id` | Task owner only |
| `PUT` | `/update-task/:id` | Task owner only |
| `DELETE` | `/delete-task/:id` | Task owner only |

## Request Validation

### Register

```json
{
  "username": "johndoe",
  "password": "secret123",
  "role": "user"
}
```

Rules:

- `username`: 3 to 20 characters
- `password`: 6 to 100 characters
- `role`: optional, must be `admin` or `user`

### Login

```json
{
  "username": "johndoe",
  "password": "secret123"
}
```

### Create or Update Task

```json
{
  "title": "Finish README",
  "description": "Write polished documentation for the API project"
}
```

Rules:

- `title`: required
- `description`: optional

## Example API Flow

### 1. Register a User

```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"johndoe\",\"password\":\"secret123\",\"role\":\"user\"}"
```

### 2. Login

```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"johndoe\",\"password\":\"secret123\"}"
```

Example response:

```json
{
  "token": "your_jwt_token"
}
```

### 3. Create a Task

```bash
curl -X POST http://localhost:3000/create-task \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_jwt_token" \
  -d "{\"title\":\"Build API\",\"description\":\"Create task endpoints with Hono\"}"
```

### 4. Get a Task by ID

```bash
curl http://localhost:3000/get-task/1 \
  -H "Authorization: Bearer your_jwt_token"
```

## Current Access Rules

- Any authenticated user can create a task
- Only `admin` users can fetch all tasks using `/get-tasks`
- A user can only view, update, or delete their own task by ID

## Notes

- The SQLite database file is `tasksAPI.sqlite`
- Tables are created automatically at startup if they do not exist
- Passwords are hashed before being stored
- CORS and request logging are enabled globally

## Future Improvements

- Add pagination and filtering for task lists
- Support task completion status and due dates
- Add refresh tokens and better auth lifecycle handling
- Introduce tests for routes and controllers
- Add Docker support for easier environment setup
- Group routes with versioned prefixes such as `/api/v1`

## License

This project is open for learning, experimentation, and extension.
