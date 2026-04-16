const API_BASE =
  window.location.port === "5500" ? "http://localhost:5000/api" : "/api";

const getToken = () => localStorage.getItem("authToken") || "";
const getRole = () => localStorage.getItem("authRole") || "";
const getUser = () => JSON.parse(localStorage.getItem("authUser") || "null");
const currentPage = () => window.location.pathname.split("/").pop() || "home.html";

const saveAuth = ({ token, user }) => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("authRole", user.role);
  localStorage.setItem("authUser", JSON.stringify(user));
};

const clearAuth = () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authRole");
  localStorage.removeItem("authUser");
};

const showAlert = (containerId, message, type = "danger") => {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.innerHTML = `<div class="alert alert-${type}" role="alert">${message}</div>`;
};

const apiRequest = async (endpoint, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.message || "Request failed");
    err.payload = data;
    throw err;
  }

  return data;
};

const requireRole = (role, redirectPage = "home.html") => {
  if (!getToken() || getRole() !== role) {
    window.location.href = redirectPage;
  }
};

const redirectIfLoggedIn = (roleToPageMap = {}) => {
  const role = getRole();
  const token = getToken();
  if (!token || !roleToPageMap[role]) return;
  window.location.href = roleToPageMap[role];
};

const attachLogout = (buttonId = "logoutBtn") => {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.addEventListener("click", () => {
    clearAuth();
    window.location.href = "home.html";
  });
};

const createNavLink = (href, label, active = false) =>
  `<li class="nav-item"><a class="nav-link${active ? " active" : ""}" href="${href}">${label}</a></li>`;

const mountNavbar = () => {
  const host = document.getElementById("appNav");
  if (!host) return;

  const role = getRole();
  const page = currentPage();

  const publicLinks = [
    ["home.html", "Home"],
    ["departments.html", "Departments"],
    ["doctors.html", "Doctors"],
    ["appointment-booking.html", "Book Appointment"]
  ];

  const guestAuthLinks = [
    ["patient-login.html", "Patient Login"],
    ["patient-register.html", "Patient Register"],
    ["doctor-login.html", "Doctor Login"],
    ["admin-login.html", "Admin Login"]
  ];

  const roleDashboards = {
    patient: ["patient-dashboard.html", "Patient Dashboard"],
    doctor: ["doctor-dashboard.html", "Doctor Dashboard"],
    admin: ["admin-dashboard.html", "Admin Dashboard"]
  };

  const leftItems = publicLinks
    .map(([href, label]) => createNavLink(href, label, href === page))
    .join("");

  const rightItems =
    role && roleDashboards[role]
      ? `${createNavLink(
          roleDashboards[role][0],
          roleDashboards[role][1],
          roleDashboards[role][0] === page
        )}<li class="nav-item"><button id="logoutBtn" class="btn btn-sm btn-outline-light ms-2">Logout</button></li>`
      : guestAuthLinks
          .map(([href, label]) => createNavLink(href, label, href === page))
          .join("");

  host.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark" style="background-color: #005a9c">
      <div class="container">
        <a class="navbar-brand" href="home.html">Gov Hospital AMS</a>
        <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#navLinks">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navLinks">
          <ul class="navbar-nav me-auto">${leftItems}</ul>
          <ul class="navbar-nav ms-auto align-items-lg-center">${rightItems}</ul>
        </div>
      </div>
    </nav>
  `;

  if (role) {
    attachLogout();
  }
};

const downloadAppointmentReceipt = (appointment, patient) => {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error("PDF library not loaded");
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Government Hospital Appointment Receipt", 14, 20);

  doc.setFontSize(11);
  doc.text(`Receipt Date: ${new Date().toLocaleString()}`, 14, 30);
  doc.text(`Patient: ${patient?.fullName || "-"}`, 14, 40);
  doc.text(`Patient Email: ${patient?.email || "-"}`, 14, 48);
  doc.text(`Doctor: ${appointment?.doctorId?.fullName || "-"}`, 14, 56);
  doc.text(`Department: ${appointment?.departmentId?.name || "-"}`, 14, 64);
  doc.text(
    `Appointment Date: ${new Date(appointment?.appointmentDate).toLocaleDateString()}`,
    14,
    72
  );
  doc.text(`Time Slot: ${appointment?.timeSlot || "-"}`, 14, 80);
  doc.text(`Status: ${appointment?.status || "Pending"}`, 14, 88);
  doc.text(`Appointment ID: ${appointment?._id || "-"}`, 14, 96);

  doc.save(`appointment-receipt-${appointment?._id || "receipt"}.pdf`);
};
