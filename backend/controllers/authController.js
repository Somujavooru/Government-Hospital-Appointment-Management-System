const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const Admin = require("../models/Admin");
const Doctor = require("../models/Doctor");

const ensureDatabaseReady = (res) => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  res.status(503).json({
    message: "Database is offline. Start MongoDB to use login and registration."
  });
  return false;
};

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });

const registerPatient = async (req, res, next) => {
  try {
    if (!ensureDatabaseReady(res)) return;

    const { fullName, email, phone, password } = req.body;

    const existingPatient = await Patient.findOne({ email });
    if (existingPatient) {
      return res.status(400).json({ message: "Patient already registered with this email" });
    }

    const patient = await Patient.create({ fullName, email, phone, password });

    return res.status(201).json({
      message: "Patient registration successful",
      token: generateToken(patient._id, "patient"),
      user: {
        id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
        role: "patient"
      }
    });
  } catch (error) {
    return next(error);
  }
};

const loginPatient = async (req, res, next) => {
  try {
    if (!ensureDatabaseReady(res)) return;

    const { email, password } = req.body;
    const patient = await Patient.findOne({ email });

    if (!patient || !(await patient.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid patient credentials" });
    }

    return res.json({
      message: "Patient login successful",
      token: generateToken(patient._id, "patient"),
      user: {
        id: patient._id,
        fullName: patient.fullName,
        email: patient.email,
        role: "patient"
      }
    });
  } catch (error) {
    return next(error);
  }
};

const loginAdmin = async (req, res, next) => {
  try {
    if (!ensureDatabaseReady(res)) return;

    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    return res.json({
      message: "Admin login successful",
      token: generateToken(admin._id, "admin"),
      user: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: "admin"
      }
    });
  } catch (error) {
    return next(error);
  }
};

const loginDoctor = async (req, res, next) => {
  try {
    if (!ensureDatabaseReady(res)) return;

    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ email }).populate("departmentId", "name");

    if (!doctor || !(await doctor.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid doctor credentials" });
    }

    return res.json({
      message: "Doctor login successful",
      token: generateToken(doctor._id, "doctor"),
      user: {
        id: doctor._id,
        fullName: doctor.fullName,
        email: doctor.email,
        department: doctor.departmentId?.name || "",
        role: "doctor"
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerPatient,
  loginPatient,
  loginAdmin,
  loginDoctor
};
