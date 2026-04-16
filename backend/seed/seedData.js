const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");
const Patient = require("../models/Patient");
const Department = require("../models/Department");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Admin.deleteMany(),
      Patient.deleteMany(),
      Department.deleteMany(),
      Doctor.deleteMany(),
      Appointment.deleteMany()
    ]);

    const admin = await Admin.create({
      fullName: "Hospital Admin",
      email: "admin@govhospital.com",
      password: "Admin@123"
    });

    const departments = await Department.insertMany([
      { name: "Cardiology", description: "Heart and blood vessel treatment" },
      { name: "Neurology", description: "Brain and nervous system treatment" },
      { name: "Orthopedics", description: "Bones and joints treatment" }
    ]);

    const doctors = await Doctor.create([
      {
        fullName: "Dr. Asha Verma",
        email: "asha.verma@govhospital.com",
        phone: "9990001111",
        specialization: "Cardiologist",
        departmentId: departments[0]._id,
        password: "Doctor@123",
        schedules: [
          { dayOfWeek: "Monday", slots: ["09:00-09:30", "09:30-10:00"] },
          { dayOfWeek: "Wednesday", slots: ["11:00-11:30", "11:30-12:00"] }
        ]
      },
      {
        fullName: "Dr. Ravi Menon",
        email: "ravi.menon@govhospital.com",
        phone: "9990002222",
        specialization: "Neurologist",
        departmentId: departments[1]._id,
        password: "Doctor@123",
        schedules: [
          { dayOfWeek: "Tuesday", slots: ["10:00-10:30", "10:30-11:00"] },
          { dayOfWeek: "Thursday", slots: ["14:00-14:30", "14:30-15:00"] }
        ]
      }
    ]);

    const patient = await Patient.create({
      fullName: "Rohan Sharma",
      email: "rohan.sharma@example.com",
      phone: "8881234567",
      password: "Patient@123"
    });

    await Appointment.create({
      patientId: patient._id,
      doctorId: doctors[0]._id,
      departmentId: departments[0]._id,
      appointmentDate: new Date(),
      timeSlot: "09:00-09:30",
      status: "Confirmed"
    });

    console.log("Dummy data seeded successfully");
    console.log("Admin login: admin@govhospital.com / Admin@123");
    console.log("Doctor login: asha.verma@govhospital.com / Doctor@123");
    console.log("Patient login: rohan.sharma@example.com / Patient@123");
  } catch (error) {
    console.error("Error seeding data:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
