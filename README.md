# Event Management API

A RESTful Event Management API built with **Node.js, Express.js, TypeScript, and PostgreSQL**. This application provides authentication, role-based authorization, event management, ticket booking, and booking cancellation with proper database transaction handling.

## Project Overview

The Event Management API allows users to register, log in, create and manage events, book tickets, and cancel their bookings.

The application supports two user roles:

- **Organizer:** Can create events, update and delete their own events, and manage event information.
- **Attendee:** Can browse events, book tickets, view personal bookings, and cancel their own bookings.

## Live Links

- **GitHub Repository:** https://github.com/suvo753/L2--A2-
- **Live API:** https://a2-ten-livid.vercel.app
- **Interview Video:** https://drive.google.com/file/d/11zaRs4Lj3tKF2vqlKJVeAlU8LxX7Zj5W/view?usp=sharing     or      https://drive.google.com/file/d/1j2oSt-3Vhnirlk6dNn5_lT9vqV2hOZv5/view?usp=drive_link  

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Type-safe development |
| PostgreSQL | Relational database |
| `pg` | PostgreSQL client |
| JWT | Authentication |
| Bcrypt | Password hashing |

## Features

### Authentication and Authorization

- User registration and login.
- Secure password hashing using Bcrypt.
- JWT-based authentication.
- Role-based access control.
- Support for Organizer and Attendee roles.
- Protected API routes.

### Event Management

- Organizers can create events.
- Public users can browse all events.
- Search events using partial, case-insensitive matching.
- Retrieve individual event details with organizer information.
- Organizers can update their own events.
- Organizers can delete their own events.
- Prevent deletion of events with confirmed bookings.
- Automatically manage available seats when event capacity changes.

### Booking Management

- Authenticated users can book available events.
- Users cannot book their own events.
- Validate event existence and availability.
- Prevent booking past events.
- Calculate total booking price automatically.
- Update available seats after successful booking.
- View personal booking history with event details.
- Cancel personal bookings.
- Restore available seats after cancellation.
- Prevent duplicate cancellation.
- Use PostgreSQL transactions to maintain data consistency.

## API Documentation

Base URL:

text
/api/v1


### Authentication Routes

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Login user | Public |

### Event Routes

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create a new event | Organizer |
| GET | `/events` | Get all events | Public |
| GET | `/events?search=workshop` | Search events | Public |
| GET | `/events/:id` | Get a single event | Public |
| PATCH | `/events/:id` | Update an event | Event Owner |
| DELETE | `/events/:id` | Delete an event | Event Owner |

### Booking Routes

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Create a booking | Authenticated User |
| GET | `/bookings` | Get personal bookings | Authenticated User |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking Owner |

## Request Body Examples

### 1. Register User

**POST** `/api/v1/auth/signup`

json
{
  "name": "Anvir Shuvo",
  "email": "shuvo@example.com",
  "password": "12345678",
  "role": "organizer"
}


For an attendee account, use:

json
{
  "name": "Anvir Shuvo",
  "email": "attendee@example.com",
  "password": "12345678",
  "role": "attendee"
}


### 2. Login User

**POST** `/api/v1/auth/login`

json
{
  "email": "shuvo@example.com",
  "password": "12345678"
}


A successful login returns an authentication token. Use that token to access protected routes.

### 3. Create Event

**POST** `/api/v1/events`

Requires Organizer authentication.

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


Available seats are initialized using the total seat capacity.

### 4. Update Event

**PATCH** `/api/v1/events/:id`

Requires authentication as the event owner.

json
{
  "title": "Advanced Web Development Workshop",
  "price": 700
}


Only the supported event fields can be updated.

### 5. Create Booking

**POST** `/api/v1/bookings`

Requires authentication.

json
{
  "event_id": 1,
  "tickets_booked": 2
}


The total price is calculated automatically using the event price and requested ticket quantity.

## Authentication

Protected endpoints require a valid JWT token in the Authorization header.

**Bearer Token:**

text
Authorization: Bearer YOUR_JWT_TOKEN


The API also supports sending the raw JWT token, according to the authentication middleware implementation.

Access permissions are enforced using role-based authorization and resource ownership checks.

## HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

## Database Structure

The application uses PostgreSQL with three main relational tables.

### Users

Stores user account information, including name, email, hashed password, role, and timestamps.

### Events

Stores event information, including organizer ID, title, description, category, date, location, total seats, available seats, price, and timestamps.

### Bookings

Stores booking information, including event ID, attendee ID, number of tickets, total price, booking status, and timestamps.

Foreign key relationships maintain the association between users, events, and bookings.


## Error Handling

The API provides consistent JSON responses for successful requests and errors.

Example success response:

json
{
  "success": true,
  "message": "Request successful",
  "data": {}
}


Example error response:

json
{
  "success": false,
  "message": "Resource not found"
}


Actual response messages depend on the requested endpoint and validation result.

## Project Structure

The project follows a modular architecture to keep routes, controllers, services, and interfaces organized.

text
src/
├── config/
├── middleware/
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── utils/
└── server.ts


## Security and Data Consistency

- Passwords are hashed before storing them in the database.
- JWT authentication protects private endpoints.
- Role-based authorization restricts access to protected operations.
- Parameterized SQL queries help prevent SQL injection.
- Database transactions maintain consistency during booking and cancellation.
- Ownership validation prevents users from modifying other users' resources.

## Author

Anvir Shuvo

- GitHub: https://github.com/suvo753

---

**Built with Node.js, Express.js, TypeScript, and PostgreSQL.**