# SES Ticket System

A full-stack ticket management system built with React, Node.js, and MongoDB.

## Prerequisites
- Node.js (v16+)
- MongoDB running locally on port 27017

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
npm run seed      # loads dummy data (10 users, 3 projects, 5 tickets)
npm run dev       # starts on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start         # starts on http://localhost:3000
```

## Test Credentials
| Employee ID | Password |
|-------------|----------|
| user1       | 123456   |
| user2       | 123456   |
| ...         | ...      |
| user10      | 123456   |

## Features
- Login / Register
- Dashboard with quick-access cards
- View assigned projects
- Ticket list per project (ID, Title, Status, Assigned To)
- Create tickets (Bug/Feature, Priority, Assign To user)
- My Pendency — tickets assigned to you
- Ticket Detail with status update (Open → In Progress → Testing → Done)
