# Government Hospital Appointment Management System

A full-stack web application for government hospitals to manage patient appointments, doctors, departments, and schedule workflows.

## Tech Stack
- Frontend: HTML, CSS, JavaScript, Bootstrap
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT (role-based: patient, doctor, admin)

## Folder Structure

```
Government-Hospital-Appointment-Management-System/
  backend/
    config/
      db.js
    controllers/
      authController.js
      appointmentController.js
      departmentController.js
      doctorController.js
    middleware/
      authMiddleware.js
      errorMiddleware.js
      validateMiddleware.js
    models/
      Admin.js
      Appointment.js
      Department.js
      Doctor.js
      Patient.js
    routes/
      authRoutes.js
      appointmentRoutes.js
      departmentRoutes.js
      doctorRoutes.js
    seed/
      seedData.js
    server.js
  frontend/
    css/
      styles.css
    js/
      app.js
    pages/
      home.html
      patient-register.html
      patient-login.html
      admin-login.html
      doctor-login.html
      departments.html
      doctors.html
      appointment-booking.html
      patient-dashboard.html
      doctor-dashboard.html
      admin-dashboard.html
  .env.example
  package.json
  README.md
```

## Database Collections
- Patients
- Doctors
- Departments
- Appointments
- Admins

## Appointment Fields
- patientId
- doctorId
- departmentId
- appointmentDate
- timeSlot
- status

## API Routes

### Auth
- POST /api/auth/patient/register
- POST /api/auth/patient/login
- POST /api/auth/admin/login
- POST /api/auth/doctor/login

### Departments
- GET /api/departments
- POST /api/departments (admin)
- PUT /api/departments/:id (admin)
- DELETE /api/departments/:id (admin)

### Doctors
- GET /api/doctors
- POST /api/doctors (admin)
- PUT /api/doctors/:id (admin)
- DELETE /api/doctors/:id (admin)
- PUT /api/doctors/:id/schedules (admin)

### Appointments
- POST /api/appointments (patient)
- GET /api/appointments/patient (patient)
- GET /api/appointments/doctor/daily?date=YYYY-MM-DD (doctor)
- GET /api/appointments/admin (admin)
- PUT /api/appointments/:id/status (admin)

## Setup and Run (Step by Step)

1. Open terminal and go to project folder:
   - cd Government-Hospital-Appointment-Management-System

2. Install dependencies:
   - npm install

3. Create environment file:
   - Copy .env.example to .env
   - Update values if needed (MONGO_URI, JWT_SECRET, etc.)

4. Start MongoDB:
   - Ensure MongoDB server is running locally or use MongoDB Atlas URI

5. Seed dummy data:
   - npm run seed

6. Start server:
   - npm run dev
   - or npm start

7. Open app in browser:
   - http://localhost:5000

## Dummy Credentials (from seed)
- Admin: admin@govhospital.com / Admin@123
- Doctor: asha.verma@govhospital.com / Doctor@123
- Patient: rohan.sharma@example.com / Patient@123

## Notes
- Frontend and backend are served by Express from one app.
- Admin dashboard supports department and doctor management, schedule updates, and appointment status updates.
- Booking conflicts are prevented for the same doctor, date, and time slot.

## Extra Features Added
- Role-aware navigation bar is available on all pages.
- Route guards redirect users based on role and login state.
- Doctor list supports search by name, specialization, and department filter.
- Patient dashboard supports appointment filtering by date and status.
- Admin dashboard supports appointment search/filter and doctor search/filter.
- Appointment booking page can download a PDF receipt after successful booking.
