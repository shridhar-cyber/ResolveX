# ResolveX – IT Service Desk & Issue Management Platform

ResolveX is a MERN-stack web application designed to help organizations manage technical issues through a centralized ticket management system.

Employees can report issues, support agents can manage and resolve tickets, and administrators can oversee support operations.

## Planned Features

- Role-based access for Employees, Agents, and Admins
- Secure registration and login using JWT
- Ticket creation, assignment, and status tracking
- Priority management and SLA tracking
- Comments and ticket activity history
- Admin dashboard and support analytics

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcrypt

## Project Structure

```text
ResolveX/
├── client/          # React frontend
├── server/          # Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/
├── docs/            # Project documentation
└── README.md
```

## Current Progress

- [x] Backend setup
- [x] MongoDB connection
- [x] User model and password hashing
- [x] JWT authentication
- [x] Registration and login APIs
- [x] Protected user profile API
- [ ] Ticket management
- [ ] Role-based dashboards
- [ ] Frontend integration
- [ ] Testing and documentation

## Running the Backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resolvex
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secure_random_secret
NODE_ENV=development
```

Start the development server:

```bash
npm run dev
```

Health check: `http://localhost:5000/api/health`

## Project Status

Currently under active development.