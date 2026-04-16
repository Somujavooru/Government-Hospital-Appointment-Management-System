const Doctor = require("../models/Doctor");
const Department = require("../models/Department");
const mongoose = require("mongoose");
const { fallbackDoctors } = require("../config/fallbackData");

const getDoctors = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      let doctors = [...fallbackDoctors];

      if (req.query.departmentId) {
        doctors = doctors.filter((d) => d.departmentId?._id === req.query.departmentId);
      }
      if (req.query.name) {
        const q = req.query.name.toLowerCase();
        doctors = doctors.filter((d) => d.fullName.toLowerCase().includes(q));
      }
      if (req.query.specialization) {
        const q = req.query.specialization.toLowerCase();
        doctors = doctors.filter((d) => d.specialization.toLowerCase().includes(q));
      }

      return res.json(doctors);
    }

    const filter = {};
    if (req.query.departmentId) filter.departmentId = req.query.departmentId;
    if (req.query.name) {
      filter.fullName = { $regex: req.query.name, $options: "i" };
    }
    if (req.query.specialization) {
      filter.specialization = { $regex: req.query.specialization, $options: "i" };
    }

    const doctors = await Doctor.find(filter)
      .select("-password")
      .populate("departmentId", "name")
      .sort({ fullName: 1 });

    return res.json(doctors);
  } catch (error) {
    return next(error);
  }
};

const createDoctor = async (req, res, next) => {
  try {
    const { fullName, email, phone, specialization, departmentId, password } = req.body;

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: "Doctor already exists with this email" });
    }

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    const doctor = await Doctor.create({
      fullName,
      email,
      phone,
      specialization,
      departmentId,
      password,
      schedules: []
    });

    const doctorResponse = await Doctor.findById(doctor._id)
      .select("-password")
      .populate("departmentId", "name");

    return res.status(201).json({ message: "Doctor created", doctor: doctorResponse });
  } catch (error) {
    return next(error);
  }
};

const updateDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, specialization, departmentId } = req.body;

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { fullName, email, phone, specialization, departmentId },
      { new: true, runValidators: true }
    )
      .select("-password")
      .populate("departmentId", "name");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    return res.json({ message: "Doctor updated", doctor });
  } catch (error) {
    return next(error);
  }
};

const deleteDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findByIdAndDelete(id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    return res.json({ message: "Doctor deleted" });
  } catch (error) {
    return next(error);
  }
};

const updateDoctorSchedules = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { schedules } = req.body;

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    doctor.schedules = schedules;
    await doctor.save();

    const updatedDoctor = await Doctor.findById(id)
      .select("-password")
      .populate("departmentId", "name");

    return res.json({ message: "Doctor schedules updated", doctor: updatedDoctor });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  updateDoctorSchedules
};
