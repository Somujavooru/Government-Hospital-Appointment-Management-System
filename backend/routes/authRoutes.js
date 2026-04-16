const express = require("express");
const { body } = require("express-validator");
const {
  registerPatient,
  loginPatient,
  loginAdmin,
  loginDoctor
} = require("../controllers/authController");
const validateRequest = require("../middleware/validateMiddleware");

const router = express.Router();

router.post(
  "/patient/register",
  [
    body("fullName").notEmpty().withMessage("Full name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
  ],
  validateRequest,
  registerPatient
);

router.post(
  "/patient/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validateRequest,
  loginPatient
);

router.post(
  "/admin/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validateRequest,
  loginAdmin
);

router.post(
  "/doctor/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validateRequest,
  loginDoctor
);

module.exports = router;
