const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Department = require("../models/Department");

const bookAppointment = async (req, res, next) => {
  try {
    const patientId = req.user.id;
    const { doctorId, departmentId, appointmentDate, timeSlot } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    // Prevent duplicate bookings for the same doctor/date/slot.
    const existing = await Appointment.findOne({
      doctorId,
      appointmentDate: new Date(appointmentDate),
      timeSlot
    });

    if (existing) {
      return res.status(409).json({ message: "Selected slot is already booked" });
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      departmentId,
      appointmentDate,
      timeSlot,
      status: "Pending"
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("patientId", "fullName email phone")
      .populate("doctorId", "fullName specialization")
      .populate("departmentId", "name");

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment: populatedAppointment
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Selected slot is already booked" });
    }
    return next(error);
  }
};

const getPatientAppointments = async (req, res, next) => {
  try {
    const query = { patientId: req.user.id };
    if (req.query.status) query.status = req.query.status;
    if (req.query.date) {
      const start = new Date(req.query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(req.query.date);
      end.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(query)
      .populate("doctorId", "fullName specialization")
      .populate("departmentId", "name")
      .sort({ appointmentDate: -1, createdAt: -1 });

    return res.json(appointments);
  } catch (error) {
    return next(error);
  }
};

const getAllAppointments = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.date) {
      const start = new Date(req.query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(req.query.date);
      end.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(query)
      .populate("patientId", "fullName email phone")
      .populate("doctorId", "fullName specialization")
      .populate("departmentId", "name")
      .sort({ appointmentDate: -1, createdAt: -1 });

    const search = (req.query.search || "").trim().toLowerCase();
    if (!search) {
      return res.json(appointments);
    }

    const filteredAppointments = appointments.filter((a) => {
      const patient = `${a.patientId?.fullName || ""} ${a.patientId?.email || ""}`.toLowerCase();
      const doctor = `${a.doctorId?.fullName || ""} ${a.doctorId?.specialization || ""}`.toLowerCase();
      const department = `${a.departmentId?.name || ""}`.toLowerCase();
      const slot = `${a.timeSlot || ""}`.toLowerCase();
      return (
        patient.includes(search) ||
        doctor.includes(search) ||
        department.includes(search) ||
        slot.includes(search)
      );
    });

    return res.json(filteredAppointments);
  } catch (error) {
    return next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("patientId", "fullName email phone")
      .populate("doctorId", "fullName specialization")
      .populate("departmentId", "name");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    return res.json({ message: "Appointment status updated", appointment });
  } catch (error) {
    return next(error);
  }
};

const getDoctorDailyAppointments = async (req, res, next) => {
  try {
    const doctorId = req.user.id;
    const dateQuery = req.query.date ? new Date(req.query.date) : new Date();

    const start = new Date(dateQuery);
    start.setHours(0, 0, 0, 0);

    const end = new Date(dateQuery);
    end.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctorId,
      appointmentDate: { $gte: start, $lte: end }
    })
      .populate("patientId", "fullName phone")
      .populate("departmentId", "name")
      .sort({ timeSlot: 1 });

    return res.json(appointments);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookAppointment,
  getPatientAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  getDoctorDailyAppointments
};
