const Department = require("../models/Department");
const mongoose = require("mongoose");
const { fallbackDepartments } = require("../config/fallbackData");

const getDepartments = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json(fallbackDepartments);
    }

    const departments = await Department.find().sort({ name: 1 });
    return res.json(departments);
  } catch (error) {
    return next(error);
  }
};

const createDepartment = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const existing = await Department.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: "Department already exists" });
    }

    const department = await Department.create({ name, description });
    return res.status(201).json({ message: "Department created", department });
  } catch (error) {
    return next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const department = await Department.findByIdAndUpdate(
      id,
      { name, description },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    return res.json({ message: "Department updated", department });
  } catch (error) {
    return next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const department = await Department.findByIdAndDelete(id);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    return res.json({ message: "Department deleted" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
