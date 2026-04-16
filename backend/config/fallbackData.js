const fallbackDepartments = [
  {
    _id: "64c10a111111111111111111",
    name: "Cardiology",
    description: "Heart and blood vessel treatment"
  },
  {
    _id: "64c10a222222222222222222",
    name: "Neurology",
    description: "Brain and nervous system treatment"
  },
  {
    _id: "64c10a333333333333333333",
    name: "Orthopedics",
    description: "Bones and joints treatment"
  }
];

const fallbackDoctors = [
  {
    _id: "64c20a111111111111111111",
    fullName: "Dr. Asha Verma",
    email: "asha.verma@govhospital.com",
    phone: "9990001111",
    specialization: "Cardiologist",
    departmentId: {
      _id: "64c10a111111111111111111",
      name: "Cardiology"
    }
  },
  {
    _id: "64c20a222222222222222222",
    fullName: "Dr. Ravi Menon",
    email: "ravi.menon@govhospital.com",
    phone: "9990002222",
    specialization: "Neurologist",
    departmentId: {
      _id: "64c10a222222222222222222",
      name: "Neurology"
    }
  },
  {
    _id: "64c20a333333333333333333",
    fullName: "Dr. Priya Nair",
    email: "priya.nair@govhospital.com",
    phone: "9990003333",
    specialization: "Orthopedic Surgeon",
    departmentId: {
      _id: "64c10a333333333333333333",
      name: "Orthopedics"
    }
  }
];

module.exports = {
  fallbackDepartments,
  fallbackDoctors
};
