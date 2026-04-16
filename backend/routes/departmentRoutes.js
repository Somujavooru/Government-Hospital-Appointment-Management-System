const express = require("express");
const { body } = require("express-validator");
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
} = require("../controllers/departmentController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateMiddleware");

const router = express.Router();

router.get("/", getDepartments);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  [
    body("name").notEmpty().withMessage("Department name is required"),
    body("description").notEmpty().withMessage("Department description is required")
  ],
  validateRequest,
  createDepartment
);

router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  [
    body("name").notEmpty().withMessage("Department name is required"),
    body("description").notEmpty().withMessage("Department description is required")
  ],
  validateRequest,
  updateDepartment
);

router.delete("/:id", protect, authorizeRoles("admin"), deleteDepartment);

module.exports = router;
