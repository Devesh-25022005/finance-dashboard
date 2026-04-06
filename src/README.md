# Finance Dashboard API

A backend REST API for a finance dashboard system with role-based access control, built with Node.js, Express, and SQLite.

## Author
Devesh
GitHub: https://github.com/Devesh-25022005

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via better-sqlite3)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Project Structure

finance-dashboard/
├── src/
│   ├── app.js                    
│   ├── routes/                   
│   │   ├── authRoutes.js
│   │   ├── recordsRoutes.js
│   │   ├── userRoutes.js
│   │   └── dashboardRoutes.js
│   ├── controllers/              
│   │   ├── authController.js
│   │   ├── recordsController.js
│   │   ├── userController.js
│   │   └── dashboardController.js
│   ├── middleware/               
│   │   └── auth.js
│   └── db/                       
│       ├── database.js
│       └── schema.js
├── .env
├── .gitignore
└── package.json

## Setup Instructions

1. Clone the repository
2. Install dependencies:

npm install

3. Create a .env file in root folder:

PORT=3000
JWT_SECRET=your_secret_key_here

4. Start the server:

node src/app.js

Server runs at http://localhost:3000

## Roles and Permissions

| Role    | Permissions                                              |
|---------|----------------------------------------------------------|
| admin   | Full access - manage users, records and dashboard        |
| analyst | View records and dashboard only                          |
| viewer  | Can register and login but cannot access records         |

## API Endpoints

### Auth (No token required)
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| POST   | /api/auth/register    | Register a new user  |
| POST   | /api/auth/login       | Login and get token  |

### Records (Token required)
| Method | Endpoint              | Access         | Description          |
|--------|-----------------------|----------------|----------------------|
| POST   | /api/records          | Admin          | Create a record      |
| GET    | /api/records          | Admin, Analyst | Get all records      |
| GET    | /api/records/:id      | Admin, Analyst | Get single record    |
| PUT    | /api/records/:id      | Admin          | Update a record      |
| DELETE | /api/records/:id      | Admin          | Delete a record      |

### Users (Token required)
| Method | Endpoint              | Access  | Description          |
|--------|-----------------------|---------|----------------------|
| GET    | /api/users            | Admin   | Get all users        |
| GET    | /api/users/:id        | Admin   | Get single user      |
| PUT    | /api/users/:id        | Admin   | Update role/status   |
| DELETE | /api/users/:id        | Admin   | Delete a user        |

### Dashboard (Token required)
| Method | Endpoint                    | Access         | Description            |
|--------|-----------------------------|----------------|------------------------|
| GET    | /api/dashboard/summary      | Admin, Analyst | Income, expenses, balance |
| GET    | /api/dashboard/categories   | Admin, Analyst | Category wise totals   |
| GET    | /api/dashboard/recent       | Admin, Analyst | Recent 10 transactions |
| GET    | /api/dashboard/trends       | Admin, Analyst | Monthly trends         |

## Authentication

All protected routes require this header:

Authorization: Bearer YOUR_TOKEN_HERE

Get the token by calling /api/auth/login

## Filtering Records

You can filter records using query parameters:

GET /api/records?type=income
GET /api/records?category=Salary
GET /api/records?start_date=2024-01-01&end_date=2024-12-31
GET /api/records?type=expense&category=Food

## Sample Requests

### Register
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "password": "123456",
  "role": "admin"
}

### Login
POST /api/auth/login
{
  "email": "john@gmail.com",
  "password": "123456"
}

### Create Record
POST /api/records
Authorization: Bearer YOUR_TOKEN
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-15",
  "notes": "January salary"
}

### Dashboard Summary Response
{
  "total_income": 50000,
  "total_expenses": 32000,
  "net_balance": 18000
}

## Assumptions Made

- Viewer role can register and login but cannot access records or dashboard
- Only admins can create, update and delete financial records
- Admin cannot delete their own account
- Roles are assigned at registration and can be updated by admin later
- Dates are stored as text in YYYY-MM-DD format
- JWT tokens expire after 24 hours
- SQLite was chosen for simplicity as this is a local development project.
  In production, PostgreSQL or MySQL would be more appropriate.

## What I Would Add With More Time

- Pagination for records listing
- Unit and integration tests
- Rate limiting
- Soft delete functionality
- Search support across records