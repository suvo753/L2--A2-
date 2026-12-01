# Event Management API

## Project Overview

Event Management API is a backend application that allows users to create events, manage bookings, and handle event cancellations.

There are two types of users:
- **Organizer:** Can create, update, and delete their own events.
- **Attendee:** Can book events and manage their bookings.

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JWT (JSON Web Token)
- Bcrypt
- pg (PostgreSQL client)

## Features

### Authentication
- User registration
- User login
- Password hashing
- JWT-based authentication
- Role-based authorization

### Event Management
- Create events (Organizer only)
- Get all events
- Get a single event with organizer information
- Update own events (Organizer only)
- Delete own events (Organizer only)
- Prevent deleting events with confirmed bookings

### Booking Management
- Book available events
- Prevent users from booking their own events
- Check event availability
- Calculate total booking price
- View personal bookings
- Cancel bookings
- Restore available seats after cancellation

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/signup` | Register a new user |
| POST | `/api/v1/auth/login` | Login user |

### Events

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/events` | Create an event | Organizer |
| GET | `/api/v1/events` | Get all events | Public |
| GET | `/api/v1/events/:id` | Get single event | Public |
| PATCH | `/api/v1/events/:id` | Update an event | Event Owner |
| DELETE | `/api/v1/events/:id` | Delete an event | Event Owner |

### Bookings

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/bookings` | Create a booking | Authenticated User |
| GET | `/api/v1/bookings` | Get own bookings | Authenticated User |
| PATCH | `/api/v1/bookings/:id/cancel` | Cancel a booking | Booking Owner |

## Request Body Examples

### Register User

`POST /api/v1/auth/signup`

json
{
  "name": "Anvir Shuvo",
  "email": "shuvo@example.com",
  "password": "12345678",
  "role": "organizer"
}


### Login User

`POST /api/v1/auth/login`

json
{
  "email": "shuvo@example.com",
  "password": "12345678"
}


### Create Event

`POST /api/v1/events`

json
{
  "title": "Web Development Workshop",
  "description": "Learn modern web development.",
  "category": "Technology",
  "date": "2027-05-20T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}


### Create Booking

`POST /api/v1/bookings`

json
{
  "event_id": 1,
  "tickets_booked": 2
}


### Update Event

`PATCH /api/v1/events/:id`

json
{
  "title": "Advanced Web Development Workshop",
  "price": 700
}


## Authentication

Protected endpoints require a JWT token in the Authorization header.

Example:

text
Authorization: Bearer YOUR_JWT_TOKEN


The API also supports sending the raw JWT token.

## HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## Installation and Setup

### 1. Clone the Repository

bash
git clone https://github.com/suvo753/L2--A2-.git


### 2. Go to Project Directory

bash
cd L2--A2-


### 3. Install Dependencies

bash
npm install


### 4. Configure Environment Variables

Create a `.env` file in the root directory and add your database connection string, server port, and JWT secret.

env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret


Use the exact environment variable names expected by your project configuration.

### 5. Run the Project

bash
npm run dev


## Database

The application uses PostgreSQL and contains three main tables:

- `users`
- `events`
- `bookings`

Database tables are initialized when the application starts.

## Author

**Anvir Shuvo**

GitHub: https://github.com/suvo753

