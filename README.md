# 📚 StudyFlow

StudyFlow is a full-stack study management web application that helps students organize subjects, create tasks, and track their study progress.

## 📌 Overview

StudyFlow allows users to register, log in, manage their subjects, add tasks for each subject, and mark tasks as completed. It is built as a beginner-friendly full-stack project using Node.js, Express.js, EJS, PostgreSQL, and Passport.js authentication.

## ✨ Features

* User registration and login
* Session-based authentication
* Add and view subjects
* Add tasks under specific subjects
* Mark tasks as completed
* Delete tasks
* Dashboard page
* PostgreSQL database integration
* EJS-based dynamic pages

## 🛠️ Tech Stack

* Node.js
* Express.js
* PostgreSQL
* EJS
* Passport.js
* Express Session
* bcrypt
* HTML
* CSS
* JavaScript

## 📂 Project Structure

```text
StudyFlow/
│
├── public/
│   └── css/
│
├── views/
│   ├── dashboard.ejs
│   ├── login.ejs
│   ├── register.ejs
│   ├── subjects.ejs
│   └── tasks.ejs
│
├── index.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## 🗄️ Database Structure

### Users Table

* id
* email
* password

### Subjects Table

* id
* name
* user_id

### Tasks Table

* id
* title
* subject_id
* completed

## 🚀 How to Run

1. Clone the repository:

```bash
git clone <repository-url>
```

2. Open the project folder:

```bash
cd StudyFlow
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file and add your environment variables:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=studyflow
DB_PASSWORD=your_password
DB_PORT=5432

SESSION_SECRET=your_secret_here
```

5. Start the server:

```bash
node index.js
```

6. Open in your browser:

```text
http://localhost:3000
```

## 🧠 Concepts Practiced

* Express.js routing
* User authentication
* Password hashing with bcrypt
* Sessions and cookies
* Passport.js local strategy
* PostgreSQL queries
* CRUD operations
* EJS templating
* Server-side rendering
* Database relationships

## 🔮 Future Improvements

* Add deadlines for tasks
* Add progress charts
* Add subject-wise completion percentage
* Improve dashboard analytics
* Add edit subject and edit task feature
* Make UI fully responsive
* Add deployment support

## 👩‍💻 Author

Arpita Chaubey
