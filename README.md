# Student Management System

> [!IMPORTANT]
> **⚡ Backend Cold Start Notice (Render Free Tier):**
> The backend API for this project is hosted on **Render's free tier**. When inactive, Render puts the server into sleep mode. 
> As a result, the **first request or initial page load may take around 50–60 seconds** to wake up the backend instance. Please allow a minute for the initial load; subsequent requests will respond immediately.

---

## 🚀 Overview

The **Student Management System** is a full-stack web application designed to manage student records, notices, user roles, and administrative tasks efficiently. Built using a modern tech stack with Java Spring Boot on the backend and React (Vite) on the frontend.

---

## 🛠️ Tech Stack

### Backend
- **Framework:** Spring Boot 4.0.6 (Java 21)
- **Security:** Spring Security & JWT (JSON Web Tokens)
- **Database:** MySQL / Spring Data JPA / H2 (testing)
- **Build Tool:** Maven
- **Deployment:** Render / Docker

### Frontend
- **Framework:** React 19 + Vite
- **Routing:** React Router v7
- **HTTP Client:** Axios
- **Styling:** CSS3 & React Icons
- **Deployment:** Vercel

---

## ✨ Features

- 🔑 **Authentication & Security:** Secure Login/Signup with JWT token authentication and role-based authorization.
- 🎓 **Student Management:** View, add, update, and delete student details.
- 📢 **Notice Board:** Post, edit, and read institutional notices.
- 🛡️ **Role-Based Access Control:** Separate permissions for Students and Administrators.
- 📱 **Responsive Design:** Optimized layout for desktop and mobile screen sizes.

---

## 📁 Repository Structure

```
student-management/
├── Backend/                                    # Spring Boot (Java 21) Backend Application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/ng/myapp/
│   │   │   │   ├── config/                     # Security & Application Configurations
│   │   │   │   ├── controller/                 # REST Controllers (Auth, User, Notice, Academic, Course, Fee, Admin)
│   │   │   │   ├── model/                      # JPA Data Entities & Models
│   │   │   │   ├── repo/                       # Spring Data JPA Repositories
│   │   │   │   ├── security/                   # JWT Filters & Auth Providers
│   │   │   │   ├── service/                    # Business Logic Interfaces & Implementations
│   │   │   │   └── MyappApplication.java       # Main Application Entry Point
│   │   │   └── resources/                      # application.properties & Static Assets
│   │   └── test/                               # Integration & Unit Tests
│   ├── Dockerfile                              # Deployment Container Setup (Render)
│   ├── mvnw / mvnw.cmd                         # Maven Wrapper Executables
│   └── pom.xml                                 # Project Dependencies & Build Plugins
│
└── Frontend/
    └── myapp/                                  # React 19 + Vite Frontend Application
        ├── public/                             # Static Public Assets
        ├── src/
        │   ├── components/                     # UI Components (Navbar, LoadingSpinner, etc.)
        │   ├── context/                        # Global State (AuthContext)
        │   ├── pages/                          # Views (LandingPage, Login, Register, AdminDashboard, Academics, Courses, Fees, Notices, Profile)
        │   ├── services/                       # API Client Service (api.js)
        │   ├── App.jsx                         # Main Router & Application Container
        │   ├── index.css                       # Global Design Tokens & Styles
        │   └── main.jsx                        # React DOM Entry Point
        ├── .env                                # Local Environment Variables (VITE_BACKEND_URL)
        ├── package.json                        # Dependencies & NPM Scripts
        ├── vercel.json                         # Vercel Deployment Configuration
        └── vite.config.js                      # Vite Bundler Settings
```

---

## ⚙️ Local Setup Instructions

### Prerequisites
- **Java Development Kit (JDK 21)**
- **Node.js** (v18+ recommended)
- **MySQL Database**

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Configure database credentials in `src/main/resources/application.properties` (or environment variables).
3. Run the Spring Boot app:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend server will run on `http://localhost:8080`.

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd Frontend/myapp
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in `Frontend/myapp/` (or update `.env`):
   ```env
   VITE_BACKEND_URL=http://localhost:8080
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.
