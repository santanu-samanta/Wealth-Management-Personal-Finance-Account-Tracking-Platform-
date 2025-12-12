📘Wealth Management Platform

A modern wealth-management web application built with Node.js, Express, MongoDB, and EJS.
Placerly allows users to manage their finances, track assets, monitor net worth, plan transitions, and securely manage their financial data — all in one place.

This project includes:
✔ User Authentication (Access Token + Refresh Token)
✔ Asset & Financial Tracking
✔ Profile Management
✔ Email Notifications
✔ SweetAlert2 Alerts
✔ Admin Dashboard
✔ Secure File Uploads
✔ Payments (Razorpay & Stripe)

📦 Project Information

Project Name: Placerly – Wealth Management Platform

Version: 1.0.0

Author: Santanu Samanta

License: ISC

Main Entry Point: app.js

Start Command: npm start (runs nodemon app.js)

🚀 Features
👤 User Features

User registration & login (JWT Access + Refresh token)

Forgot password & email verification

Add and manage financial assets

Dashboard with charts & insights

Profile update (upload avatar, change password)

Notifications using SweetAlert2

Session handling with cookies

Secure file uploads via Multer

📊 Dashboard Features

Total Assets Overview

Category-wise Breakdown

Monthly Net Worth Growth

Recent Activity

Clean UI with EJS and Custom CSS

🧩 Admin Features

Manage Users

View Assets Data

View Registered Emails

Admin Login

Admin Dashboard (Stats + Charts)

🧰 Technologies & Libraries Used
🔧 Backend

Node.js – JavaScript runtime

Express.js – Web framework

Mongoose – MongoDB ORM

jsonwebtoken – JWT Access + Refresh tokens

bcryptjs – Secure password hashing

express-session – Session middleware

cookie-parser – Cookie management

🎨 Frontend

EJS – Templating engine

SweetAlert2 – Popup alerts

Custom CSS

FontAwesome Icons

💳 Payments

Razorpay

Stripe

📤 Uploads

Multer – File upload middleware

📧 Email

Nodemailer – OTP, verification & notifications

🛡 Validation

Joi – Request validation schema

express-validator – Additional validation layer

🧰 Utility

dotenv – Environment variables

nodemon – Auto server restarts

⚙️ Installation & Setup
1️⃣ Clone the repository
git clone https://github.com/santanu-samanta/Placerly
cd Placerly

2️⃣ Install dependencies
npm install

3️⃣ Create .env file
PORT=3006
MONGO_URI=your_mongodb_connection

ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret

EMAIL_USER=your_email
EMAIL_PASS=your_password

RAZORPAY_KEY=your_key
RAZORPAY_SECRET=your_secret

STRIPE_SECRET_KEY=your_stripe_key

4️⃣ Run the project
npm start

🔐 Authentication Workflow

Placerly uses a secure dual-token system:

✔ Access Token

Short-lived (15–30 mins)

Used for protected routes

✔ Refresh Token

Long-lived

Stored inside database

Generates new access tokens

Allows smooth session continuation

Flow Summary

User logs in

Server returns Access + Refresh token

Access token expires → Refresh token generates new one

User stays logged in without re-authentication

🧮 Dashboard Overview

Dashboard charts and statistics include:

Total asset count

Net worth calculation

Weekly/monthly financial data

Bar, Line, and Pie charts

Aggregated stats from MongoDB

🎨 SweetAlert2 Integration

Used for:

Login and logout messages

Form errors

Success alerts

Delete confirmation

Payment alerts






### Demo Credentials

🛠 Admin Panel

  http://localhost:3006/admin/login
    email:santanusamanta@gmail.com
    password :Admin@123

👤 User Panel

  http://localhost:3006/login
    email:santanusamanta944@gmail.com
    password :Admin@123


