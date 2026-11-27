
# BitMax - MERN Ticket Management System

A full-stack ticket management system built using the MERN stack. It enables customers to create and track support tickets while support agents and administrators manage, assign, respond to, and resolve tickets.

The application also integrates email communication, allowing customers to reply to support tickets through email. Incoming email replies are processed and added to the corresponding ticket conversation.

---

## 1. Project Overview

**Project Name:** BitMax Ticket Management System

**Technology Stack:**
- Frontend: React.js, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT and bcryptjs
- State Management: Redux Toolkit
- Email Integration: Nodemailer, IMAPFlow, Mailparser
- File Storage: Cloudinary
- HTTP Client: Axios

### User Roles

- **Customer:** Creates support tickets, views ticket status, and communicates with support staff.
- **Agent:** Manages assigned tickets, responds to customers, and updates ticket status.
- **Admin:** Manages users and oversees ticket operations.

---

## 2. Main Features

### Authentication
- User registration and login.
- Email OTP verification.
- Forgot password functionality.
- Password reset through email OTP.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.

### Ticket Management
- Create and manage support tickets.
- Assign tickets to support agents.
- Update ticket status.
- View ticket conversations.
- Add public replies and internal notes.
- Upload ticket attachments.
- Maintain ticket activity history.

### Email Integration
- Send ticket creation confirmation emails.
- Send ticket assignment notifications.
- Send ticket status update emails.
- Send replies to customers through email.
- Receive customer replies through IMAP.
- Convert incoming email replies into ticket messages.
- Reopen resolved or closed tickets when an authorized customer replies.
- Track email events.

### Dashboard and Administration
- Dashboard statistics.
- User management.
- User role and status management.
- Ticket category management.
- In-app notifications.

---

## 3. Project Structure

```text
Bitmax Assignment/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   │   ├── auth/
│   │   │   ├── category/
│   │   │   ├── dashboard/
│   │   │   ├── email/
│   │   │   ├── ticket/
│   │   │   ├── ticketActivity/
│   │   │   ├── ticketMessage/
│   │   │   └── user/
│   │   │
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── routes/
│   │   ├── service/
│   │   ├── templates/
│   │   └── server.js
│   │
│   ├── package.json
│   └── .env
│
└── Frontend/
    └── Frontend/
        ├── src/
        ├── public/
        ├── package.json
        └── vite.config.js
```

*Note: The frontend path above reflects the nested `Frontend/Frontend` folder shown in the project Explorer. Adjust it if your actual folder structure differs.*

---

## 4. Requirements

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Cloudinary account
- Gmail account with an App Password for email integration

---

## 5. Backend Setup

Open a terminal and navigate to the Backend folder:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the Backend folder.

Add the following environment variables:

```env
PORT=8000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=your_jwt_expiration

EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=your_sender_email

IMAP_USER=your_gmail_address
IMAP_PASS=your_gmail_app_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the example values with your own credentials. Never commit real credentials to GitHub.

### Start the Backend

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Backend default port:

```text
http://localhost:8000
```

---

## 6. Frontend Setup

Open another terminal and navigate to the frontend project directory:

```bash
cd Frontend/Frontend
```

Install dependencies:

```bash
npm install
```

### Start the Frontend

```bash
npm run dev
```

The Vite development server will display the local frontend URL in the terminal. Open that URL in your browser.

### Other Frontend Commands

Build the application:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

Preview the production build:

```bash
npm run preview
```

---

## 7. Database Configuration

The application uses MongoDB with Mongoose.

The database connection is configured in:

```text
Backend/src/config/database.js
```

Provide your MongoDB connection string through the `MONGO_URI` environment variable.

The application stores information related to:
- Users
- Tickets
- Ticket messages
- Ticket activities
- Categories
- Email events

---

## 8. Email Configuration

The application uses Nodemailer for outgoing emails and IMAPFlow with Mailparser for incoming email processing.

Configuration files:

```text
Backend/src/config/email.js
Backend/src/config/imap.js
```

Email-related services:

```text
Backend/src/service/email/
```

For Gmail integration:
1. Enable IMAP access in Gmail settings.
2. Enable 2-Step Verification on the Google account.
3. Generate a Google App Password.
4. Configure the email and IMAP environment variables.
5. Start the backend and verify the email polling logs.

Incoming replies are processed and associated with existing tickets.

---

## 9. Cloudinary Configuration

Cloudinary is used to store uploaded ticket attachments.

Configuration file:

```text
Backend/src/config/cloudinary.js
```

Provide the following credentials in the backend `.env` file:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## 10. Application Workflow

1. A customer registers and verifies their email address.
2. The customer logs in and creates a support ticket.
3. The system stores the ticket in MongoDB.
4. The customer receives a ticket confirmation email.
5. An administrator or support agent manages and assigns the ticket.
6. The assigned agent responds through the ticket conversation.
7. The customer receives the response through email.
8. The customer can reply directly to that email.
9. The backend checks incoming emails and processes authorized replies.
10. The incoming reply is added to the corresponding ticket conversation.
11. Ticket status and activity history are updated when applicable.

---

## 11. Testing

The backend includes individual testing utilities for selected features:

```text
Backend/test-cloudinary.js
Backend/test-file-upload.js
Backend/test-inbound-email.js
Backend/test-inbound-reader.js
Backend/test-process-inbound.js
Backend/testPassword.js
```

These files are available for testing selected integrations and functionality.

Run the relevant test file using Node.js from the Backend directory, after configuring the required environment variables.

**Note:** These scripts are integration/testing utilities. A complete automated test suite and test coverage report should be added separately.

---

## 12. API Documentation

API routes are organized inside:

```text
Backend/src/routes/
```

The main route categories include:

- Authentication
- Users
- Tickets
- Ticket messages
- Ticket activities
- Categories
- Dashboard
- Email

Detailed API endpoint documentation and example requests can be added through the Postman Collection and Swagger/OpenAPI documentation.

---

## 13. Security

The application uses:
- JWT authentication.
- Password hashing with bcryptjs.
- Role-based access control.
- Protected backend routes.
- HTML sanitization using sanitize-html.
- Environment variables for sensitive configuration.
- Attachment upload handling.

---

## 14. Future Improvements

- Real-time ticket updates using Socket.IO.
- Automated unit and integration testing.
- Advanced ticket analytics.
- SLA tracking and escalation.
- Docker-based deployment.
- Automated CI/CD pipeline.

---

## 15. Author

**Project:** BitMax MERN Internship Assignment

**Description:** Full-stack ticket management system with email integration, authentication, role-based access control, and ticket conversation management.
