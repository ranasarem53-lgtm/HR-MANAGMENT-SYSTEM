HR Management System

A full-stack Human Resources Management System designed to simplify employee administration and HR operations through a centralized web application.

Overview

The HR Management System provides an organized interface for managing employees, departments, attendance records, and leave requests. It uses a React and TypeScript frontend connected to a Node.js and Express backend, with PostgreSQL for persistent data storage.

Features

- Authentication: Admin login and protected application access.
- Employee Management: Create, view, update, and delete employee records.
- Department Management: Manage departments and their information.
- Attendance Management: Record and manage employee attendance.
- Leave Management: Submit leave requests and manage their statuses.
- Persistent Storage: Store application data in PostgreSQL through Prisma ORM.
- Form Validation: Validate application input using Zod.
- Responsive Interface: Designed for convenient use across different screen sizes.

Tech Stack

Frontend

- React
- TypeScript
- Vite

Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- Zod
- JSON Web Tokens (JWT)
- bcrypt

Database

- PostgreSQL

Project Structure

managment-system/
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── prisma/
│   │   ├── migrations/     # Database migrations
│   │   └── schema.prisma   # Database schema
│   └── src/                # Backend source code
└── README.md

Getting Started

Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

1. Clone the Repository

git clone YOUR_REPOSITORY_URL
cd managment-system

2. Install Frontend Dependencies

cd client
npm install

3. Install Backend Dependencies

Open another terminal:

cd server
npm install

4. Configure Environment Variables

Create a ".env" file inside the "server" directory and configure the required environment variables.

Example:

DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/hr_management"
PORT=4000
JWT_SECRET="YOUR_SECRET_KEY"

Create the database in PostgreSQL before running the migrations.

5. Generate Prisma Client and Apply Migrations

From the "server" directory:

npx prisma generate
npx prisma migrate deploy

6. Run the Backend

From the "server" directory:

npx tsx watch src/index.ts

The API runs on:

http://localhost:4000

Health check:

http://localhost:4000/api/health

7. Run the Frontend

From the "client" directory:

npm run dev

Open the local URL displayed by Vite in your browser.

API Overview

The backend provides API functionality for the following areas:

Module| Description
Authentication| Admin authentication
Employees| Employee management
Departments| Department management
Attendance| Attendance records
Leaves| Leave request management

Detailed endpoint documentation will be provided separately.

Database

The application uses PostgreSQL with Prisma ORM.

The database schema includes the main entities:

- User
- Employee
- Department
- AttendanceRecord
- LeaveRequest

Database migrations are stored in "server/prisma/migrations".

Security

- Password hashing using bcrypt.
- JWT-based authentication.
- Environment variables for sensitive configuration.
- Input validation using Zod.

Project Status

The main application features have been implemented and tested locally.

The project is being prepared for public GitHub publication, documentation, and deployment.

Future Improvements

- Automated testing.
- Additional reporting and analytics.
- Production deployment.
- Improved role and permission management.

Author

Developed as a full-stack portfolio project.