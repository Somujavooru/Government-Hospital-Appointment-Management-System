const express = require("express");
const { body } = require("express-validator");
const {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  updateDoctorSchedules
} = require("../controllers/doctorController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateMiddleware");

const router = express.Router();

router.get("/", getDoctors);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  [
    body("fullName").notEmpty().withMessage("Doctor name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("specialization").notEmpty().withMessage("Specialization is required"),
    body("departmentId").isMongoId().withMessage("Valid department is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
  ],
  validateRequest,
  createDoctor
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  [
    body("fullName").notEmpty().withMessage("Doctor name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("specialization").notEmpty().withMessage("Specialization is required"),
    body("departmentId").isMongoId().withMessage("Valid department is required")
  ],
  validateRequest,
  updateDoctor
);

router.delete("/:id", protect, authorizeRoles("admin"), deleteDoctor);

router.put(
  "/:id/schedules",
  protect,
  authorizeRoles("admin"),
  [body("schedules").isArray().withMessage("Schedules must be an array")],
  validateRequest,
  updateDoctorSchedules
);

module.exports = router;
