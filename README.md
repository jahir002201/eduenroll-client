# EduEnroll – Frontend

EduEnroll is a responsive course enrollment and management platform built with Next.js, TypeScript, and Tailwind CSS.

## Features

- Responsive homepage
- User registration and login
- Google OAuth authentication
- Role-based dashboards
- Protected routes
- Course listing and details
- Course search, filtering, sorting, and pagination
- Student enrollment
- SSLCommerz checkout
- Payment result pages and payment history
- Course reviews and ratings
- Instructor course management
- Admin dashboard
- User role and account management

## Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- React OAuth
- Lucide React

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/jahir002201/eduenroll-client.git
cd eduenroll-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file using `.env.example`.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

### 4. Start development server

```bash
npm run dev
```

Frontend application:

`http://localhost:3000`

and Live link: `https://eduenroll-client.vercel.app`

## Available Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
```

## Application Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/courses` | Browse courses |
| `/courses/[slug]` | Course details |
| `/login` | User login |
| `/register` | User registration |
| `/student/dashboard` | Student dashboard |
| `/instructor/dashboard` | Instructor dashboard |
| `/admin/dashboard` | Admin dashboard |
| `/checkout/[enrollmentId]` | Course checkout |
| `/payment/success` | Payment success result |
| `/payment/fail` | Payment failure result |
| `/payment/cancel` | Payment cancellation result |

## User Roles

- **Student:** Browse courses, enroll in courses, make payments, and manage learning activities.
- **Instructor:** Manage courses and view enrolled students.
- **Admin:** Manage users, courses, enrollments, payments, and platform statistics.

## Authentication

The application uses JWT-based authentication with an HTTP-only refresh token cookie.

Access tokens are maintained in memory on the frontend. Protected routes restrict access based on user roles.

Google OAuth is also supported.

## Payment Integration

SSLCommerz Sandbox is used for course payments. Payment confirmation depends on backend verification, not simply the frontend redirect.

## Backend Integration

The frontend communicates with the EduEnroll Express API.

Default API URL:

`http://localhost:5000/api/v1`

and Live link: `https://eduenroll-server.vercel.app/api/v1`

## Author

**Md Jahirul Islam**

