
# 🚀 Career Swap

### Your Skills. Their Talent. One Powerful Team.

Career Swap is a skill-based collaboration platform that helps students and developers connect with people who have complementary skills, exchange knowledge, and build projects together.

## ✨ Features

- 🔐 User Registration and Login
- 🛡️ JWT Authentication and BCrypt Password Encryption
- 👤 User Profile Management
- 💡 Offer Skills and Learning Goals
- 🔍 Discover and Search Users
- 🤝 Send, Accept and Reject Connection Requests
- 🎯 Skill-Based Collaboration
- 📂 Create and Explore Projects
- 📝 Apply for Projects
- 📊 Manage Project Applications
- ⚙️ Account Settings and Password Changes
- 📱 Responsive User Interface

## 🛠️ Technology Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- JWT Authentication
- BCrypt

### Database
- MySQL
- MySQL Workbench

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub

## 📁 Project Structure

```text
CAREER-SWAP/
├── backend/
│   └── career-swap/
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/com/careerswap/
│       │   │   └── resources/
│       │   └── test/
│       ├── pom.xml
│       └── mvnw
│
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/msamiralam4627-star/Career-Swap.git
```

### 2. Configure MySQL

Create a database:

```sql
CREATE DATABASE career_swap_db;
```

### 3. Configure Application Properties

Navigate to:

`backend/career-swap/src/main/resources/`

Copy `application-example.properties` to `application.properties`.

Update the database username, password, and JWT secret with your own local values.

Never commit your actual credentials.

### 4. Run the Backend

Open a terminal:

```bash
cd backend/career-swap
```

Run:

```bash
.\mvnw.cmd spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 5. Run the Frontend

Open the `frontend` folder in Visual Studio Code.

Use the Live Server extension to launch:

`http://localhost:5500`

## 🔒 Security

- JWT-based authentication
- BCrypt password hashing
- Protected API endpoints
- CORS configuration
- Password validation

## 🎯 Project Goal

The goal of Career Swap is to create a collaborative environment where people can exchange knowledge, improve their skills, discover teammates, and turn ideas into real-world projects.

## 👨‍💻 Developer

Developed as a Java Full Stack Development project.

## 📄 License

This project is currently available for educational and portfolio purposes.
