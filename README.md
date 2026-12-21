# ResolveX – IT Service Desk Management System

ResolveX is a MERN stack project that I built to make IT support requests easier to manage.

In many organizations, employees face technical problems such as network issues, software errors or hardware failures. ResolveX provides a common platform where employees can report these problems, support agents can work on them, and administrators can manage the overall process.

## Features

- **User Login:** Secure login with different access levels for employees, agents and admins.
- **Create Tickets:** Employees can report technical issues by providing a title, description, category and priority.
- **Ticket Assignment:** Admins can assign tickets to support agents.
- **Track Progress:** Users can follow ticket statuses from Open to Assigned, In Progress, Resolved and Closed.
- **Comments:** Employees and support staff can communicate through ticket comments. Internal comments are restricted to support staff.
- **Notifications:** Notifications for important ticket updates.
- **Activity History:** Important ticket actions are recorded.
- **SLA Tracking:** Deadlines are assigned based on ticket priority, and overdue tickets are highlighted.
- **Search and Filters:** Search tickets and filter them by status and priority.
- **Role-Based Dashboards:** Each user sees information relevant to their role.

## Technologies Used

| Part | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Requests | Axios |
| Icons | Lucide React |
| Development Tools | VS Code, Git, GitHub |

## AI-Assisted Development

CodeZero was included in the development workflow as an AI coding assistant. It was used to explore coding assistance and development tasks.

ChatGPT was also used throughout development for implementation guidance, debugging and improving different parts of the application. Code changes were applied and tested locally during development.

## System Architecture

The following diagram illustrates the overall architecture of ResolveX, including the React frontend, Express backend, authentication flow, application modules, and MongoDB database.

![ResolveX System Architecture](docs/ResolveX%20%E2%80%93%20System%20Architecture.png)

## Project Structure

```text
ResolveX/
├── client/                 # React frontend
│   ├── public/
│   └── src/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── index.css
│
├── server/                 # Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── seed/
│       ├── utils/
│       ├── app.js
│       └── server.js
│
└── README.md
```

## How to Run the Project

### Requirements

- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/shridhar-cyber/ResolveX.git
cd ResolveX
```

### 2. Start the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder and add the required configuration:

```env
PORT=5000
JWT_SECRET=your_secret_key
MONGO_URI=your_mongodb_connection_string

ADMIN_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_password

AGENT_NAME=Agent
AGENT_EMAIL=agent@example.com
AGENT_PASSWORD=your_password
```

Use the MongoDB variable name expected by the backend configuration. Keep actual credentials private.

Create the initial admin and agent accounts:

```bash
node src/seed/seedUsers.js
```

Start the backend:

```bash
npm run dev
```

### 3. Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

The backend normally runs at:

`http://localhost:5000`

## Ticket Workflow

```text
Open
  ↓
Assigned
  ↓
In Progress
  ↓
Resolved
  ↓
Closed
```

Tickets can also be reopened if the issue needs further attention.

## Testing

I manually checked the main application workflows, including:

- Login for different user roles.
- Creating and viewing tickets.
- Assigning tickets to agents.
- Updating ticket status.
- Adding public and internal comments.
- Notifications and activity tracking.
- SLA deadlines and overdue indicators.
- Searching and filtering tickets.

## Future Improvements

- Email notifications.
- More detailed reports and analytics.
- Automated ticket assignment.
- Expanded automated test coverage.
- Cloud deployment.

## About

**Developed by:** Shridhar Chavan

- [GitHub](https://github.com/shridhar-cyber)
- [LinkedIn](https://www.linkedin.com/in/shridhar-chavan-41bb773a4)

**Project Repository:** [ResolveX](https://github.com/shridhar-cyber/ResolveX)

ResolveX was built as a practical project to understand how a full-stack application works, from frontend development and backend APIs to database management and user authentication.
