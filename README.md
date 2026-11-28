# DevBlog API

A RESTful blog API built with Node.js, Express, TypeScript, Prisma ORM, and MySQL.

## Technologies

- Node.js and TypeScript
- Express 5
- Prisma ORM and MySQL
- Zod
- JWT and bcryptjs
- Helmet
- Vitest and Supertest

## Features

- User registration and authentication
- Password hashing and JWT authorization
- User profile retrieval
- Post creation, updating, and deletion
- Public access to published posts
- Private access to personal posts and drafts
- Slug-based post retrieval
- Pagination
- Request validation and centralized error handling
- Database health check
- Automated tests

## Requirements

- Node.js and npm
- MySQL

## Installation

Clone the repository:

    git clone <REPOSITORY_URL>
    cd devblog-api
    npm install

Configure environment variables:

    cp .env.example .env

Set DATABASE_URL, SHADOW_DATABASE_URL, JWT_SECRET, and PORT in .env.

Create the MySQL databases:

    CREATE DATABASE devblog;
    CREATE DATABASE devblog_shadow;

Generate Prisma Client and apply migrations:

    npx prisma generate
    npx prisma migrate dev

Start the development server:

    npm run dev

The API runs at http://localhost:3000 by default.

## Available Scripts

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run build | Compile TypeScript |
| npm start | Start compiled application |
| npm test | Run automated tests |
| npm run test:watch | Run tests in watch mode |

For production migrations, run npx prisma migrate deploy.

## API Endpoints

### Health

| Method | Endpoint | Authentication |
|---|---|---|
| GET | /health | No |

### Authentication

| Method | Endpoint | Authentication |
|---|---|---|
| POST | /api/auth/register | No |
| POST | /api/auth/login | No |

Registration fields: name, email, password.

Login fields: email, password.

Both return user information and a JWT. Tokens expire after 24 hours.

Protected routes require:

    Authorization: Bearer <JWT_TOKEN>

### Users

| Method | Endpoint | Authentication |
|---|---|---|
| GET | /api/users/me | Yes |

### Posts

| Method | Endpoint | Authentication |
|---|---|---|
| GET | /api/posts | No |
| GET | /api/posts/:slug | No |
| GET | /api/posts/mine | Yes |
| POST | /api/posts | Yes |
| PATCH | /api/posts/:id | Yes |
| DELETE | /api/posts/:id | Yes |

Post creation accepts title, content, and optional published (defaults to false).

Post listing supports page and limit query parameters. The default page is 1, default limit is 10, and maximum limit is 100.

Post updates and deletions are restricted to their owners.

## Testing

Run the test suite:

    npm test

Build the application:

    npm run build

## Security

- Passwords are hashed with bcrypt.
- Authentication uses signed JWTs.
- Request validation uses Zod.
- Helmet provides HTTP security headers.
- Environment secrets are excluded from version control.
