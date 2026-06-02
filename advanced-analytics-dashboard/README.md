
# Advanced Analytics Dashboard

## Overview

Advanced Analytics Dashboard is a full-stack web application built using React, Vite, Express.js, and Supabase. The application provides user authentication, analytics visualization, team management, report management, and profile management through a modern dashboard interface.

The project uses Supabase PostgreSQL as the database and Supabase Authentication for secure user login and registration.

---

## Features

### Authentication

* User Registration
* User Login
* Protected Routes
* Session Management using Supabase Auth
* Logout Functionality

### Dashboard Overview

* Analytics Summary Cards
* Business Metrics Overview
* Responsive Dashboard Layout

### Analytics

* Revenue Analytics
* User Growth Tracking
* Event Statistics
* Interactive Charts and Graphs

### Reports Management

* Create Reports
* View Reports
* Export Reports
* Store Reports in Supabase Database

### Team Management

* Add Team Members
* View Team Members
* Role Management
* Team Directory

### User Profile

* View Profile Information
* Update Profile Details
* Manage Account Information

### Theme Support

* Light Mode
* Dark Mode

## Authentication Flow

1. User registers using email and password.
2. Account is created using Supabase Auth.
3. User logs in securely.
4. Session is maintained by Supabase.
5. Protected routes restrict unauthorized access.


## Role Based Access Control (Admin/User)
## Email Verification
## PDF Report Generation
## Real-Time Analytics
## Notifications System
## Activity Logs
## Dashboard Customization
---

## Tech Stack

### Frontend

* React.js
* Vite
* React Router DOM
* Recharts
* CSS3

### Backend

* Node.js
* Express.js
* CORS

### Database & Authentication

* Supabase PostgreSQL
* Supabase Authentication

Getting started

cd advanced-analytics-dashboard

---

## Backend Setup
-cd backend
-npm install
-npm run dev

## Frontend Setup
-cd frontend
-npm install
-npm run dev

backend runs on:
http://localhost:5000

frontend runs on:
http://localhost:5173
