const express = require("express");
const { body } = require("express-validator");
const {
  bookAppointment,
  getPatientAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  getDoctorDailyAppointments
} = require("../controllers/appointmentController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("patient"),
  [
    body("doctorId").isMongoId().withMessage("Valid doctor is required"),
    body("departmentId").isMongoId().withMessage("Valid department is required"),
    body("appointmentDate").isISO8601().withMessage("Valid appointment date is required"),
    body("timeSlot").notEmpty().withMessage("Time slot is required")
  ],
  validateRequest,
  bookAppointment
);

router.get("/patient", protect, authorizeRoles("patient"), getPatientAppointments);
router.get("/admin", protect, authorizeRoles("admin"), getAllAppointments);
router.get("/doctor/daily", protect, authorizeRoles("doctor"), getDoctorDailyAppointments);

router.put(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  [
    body("status")
      .isIn(["Pending", "Confirmed", "Completed", "Cancelled"])
      .withMessage("Invalid status")
  ],
  validateRequest,
  updateAppointmentStatus
);

module.exports = router;
