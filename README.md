# StoreRating

A full-stack web application that allows users to rate registered stores from 1 to 5. The application implements role-based access for System Administrators, Normal Users, and Store Owners.

## Features

### System Administrator
- Secure login
- Dashboard with total users, stores, and submitted ratings
- Add normal users, administrators, and store owners
- Add stores and assign store owners
- View and filter users
- View and filter stores
- Sort listings by key fields
- View user details and store-owner ratings
- Logout

### Normal User
- Sign up and login
- View all registered stores
- Search stores by name and address
- View overall store rating
- View their submitted rating
- Submit a rating from 1 to 5
- Modify their existing rating
- Change password
- Logout

### Store Owner
- Login
- Store-owner dashboard
- View average store rating
- View total ratings
- View users who submitted ratings
- Change password
- Logout

## Tech Stack

### Frontend
- React.js
- React Router
- Axios
- CSS

### Backend
- Node.js
- Express.js
- JWT Authentication
- bcryptjs
- Prisma ORM

### Database
- PostgreSQL

## Project Structure

```text
store-rating-app/
├── client/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js 18+
- npm
- PostgreSQL / Prisma PostgreSQL environment
- Git

## Installation

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd store-rating-app
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

```bash
cd ../server
npm install
```

## Environment Variables

Create a `.env` file inside the `server` directory.

Example:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_jwt_secret"
PORT=5000
```

Do not commit `.env` to GitHub.

## Database Setup

From the `server` directory:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

If using the local Prisma PostgreSQL development database, start it with:

```bash
npx prisma dev
```

Then seed the initial administrator, store owner, and store:

```bash
node src/seed.js
```

## Running the Application

### Terminal 1 — Database

If using Prisma's local PostgreSQL:

```bash
cd server
npx prisma dev
```

### Terminal 2 — Backend

```bash
cd server
npm run dev
```

Backend:

```text
http://localhost:5000
```

### Terminal 3 — Frontend

```bash
cd client
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Seed Accounts

The seed script creates the following accounts for testing.

### System Administrator

```text
Email: admin@ratingapp.com
Password: Admin@123
```

### Store Owner

```text
Email: owner@ratingapp.com
Password: Owner@123
```

A normal user can be created through the registration page.

> For production use, change or remove these development credentials.

## API Overview

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
```

### Administrator

```text
GET  /api/admin/dashboard
GET  /api/admin/users
POST /api/admin/users
GET  /api/admin/users/:id
GET  /api/admin/stores
POST /api/admin/stores
```

### Normal User

```text
GET /api/user/stores
POST /api/user/ratings
PUT /api/user/ratings/:id
PUT /api/user/change-password
```

### Store Owner

```text
GET /api/owner/dashboard
PUT /api/owner/change-password
```

## Validation Rules

- Name: 20–60 characters
- Address: maximum 400 characters
- Password: 8–16 characters
- Password must contain at least one uppercase letter
- Password must contain at least one special character
- Email must follow standard email format
- Rating must be an integer from 1 to 5

## Security

- Passwords are hashed using bcrypt
- JWT is used for authentication
- Protected API routes require authentication
- Role-based authorization restricts access to Admin, User, and Store Owner functionality
- Users can only modify their own ratings
- Environment secrets are kept outside the source code

## Database Design

The main entities are:

```text
User
 ├── id
 ├── name
 ├── email
 ├── password
 ├── address
 └── role

Store
 ├── id
 ├── name
 ├── email
 ├── address
 └── ownerId

Rating
 ├── id
 ├── rating
 ├── userId
 └── storeId
```

A user can submit only one rating per store. The rating can subsequently be modified.

## Testing

The backend APIs were tested using Postman for:

- Registration
- Login
- Role-based authorization
- Admin dashboard
- User and store management
- Store listing
- Rating submission
- Rating modification
- Store owner dashboard
- Password changes

The frontend was tested with the three supported roles.

## Author

Developed as a Full Stack Intern Coding Challenge project.

## License

This project is intended for educational and coding-assessment purposes.
