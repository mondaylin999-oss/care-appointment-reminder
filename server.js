const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3010;
const DATA_DIR = path.join(__dirname, "data");
const SEED_PATH = path.join(DATA_DIR, "seed.json");
const STORE_PATH = path.join(DATA_DIR, "store.json");

function loadStore() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.copyFileSync(SEED_PATH, STORE_PATH);
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function patientById(store, id) {
  return store.patients.find((patient) => patient.id === id);
}

function decorate(store, appointment) {
  const patient = patientById(store, appointment.patientId);
  return {
    ...appointment,
    patientName: patient ? patient.name : "Unknown",
    caregiver: patient ? patient.caregiver : "",
    phone: patient ? patient.phone : "",
    age: patient ? patient.age : null,
  };
}

function summary(store) {
  const today = store.appointments.filter((item) => item.date === store.today);
  return {
    todayCount: today.length,
    remindersDue: today.filter((item) => item.reminderStatus === "due").length,
    confirmed: today.filter((item) => item.visitStatus === "confirmed").length,
    missed: store.appointments.filter((item) => item.visitStatus === "missed").length,
  };
}

function homePayload(store) {
  const appointments = store.appointments
    .map((item) => decorate(store, item))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  return {
    clinic: store.clinic,
    desk: store.desk,
    today: store.today,
    patients: store.patients,
    appointments,
    todayAppointments: appointments.filter((item) => item.date === store.today),
    summary: summary(store),
  };
}

function updateAppointment(id, updater) {
  const store = loadStore();
  const appointment = store.appointments.find((item) => item.id === id);
  if (!appointment) {
    return { error: "Appointment not found.", statusCode: 404 };
  }
  const error = updater(appointment);
  if (error) {
    return { error, statusCode: 409 };
  }
  saveStore(store);
  return { appointment: decorate(store, appointment), home: homePayload(store) };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Care Appointment Reminder", port: PORT });
});

app.get("/api/home", (_req, res) => {
  res.json(homePayload(loadStore()));
});

app.post("/api/appointments/:id/remind", (req, res) => {
  const result = updateAppointment(req.params.id, (appointment) => {
    if (appointment.visitStatus === "missed" || appointment.visitStatus === "completed") {
      return "This visit is already closed.";
    }
    appointment.reminderStatus = "sent";
    return null;
  });
  if (result.error) return res.status(result.statusCode).json({ error: result.error });
  res.json(result);
});

app.post("/api/appointments/:id/confirm", (req, res) => {
  const result = updateAppointment(req.params.id, (appointment) => {
    if (appointment.visitStatus === "missed" || appointment.visitStatus === "completed") {
      return "This visit is already closed.";
    }
    appointment.visitStatus = "confirmed";
    if (appointment.reminderStatus === "due" || appointment.reminderStatus === "scheduled") {
      appointment.reminderStatus = "sent";
    }
    return null;
  });
  if (result.error) return res.status(result.statusCode).json({ error: result.error });
  res.json(result);
});

app.post("/api/appointments/:id/missed", (req, res) => {
  const result = updateAppointment(req.params.id, (appointment) => {
    appointment.visitStatus = "missed";
    return null;
  });
  if (result.error) return res.status(result.statusCode).json({ error: result.error });
  res.json(result);
});

app.post("/api/appointments", (req, res) => {
  const patientId = String(req.body?.patientId || "").trim();
  const date = String(req.body?.date || "").trim();
  const time = String(req.body?.time || "").trim();
  const clinician = String(req.body?.clinician || "").trim();
  const reason = String(req.body?.reason || "").trim();
  if (!patientId || !date || !time || !clinician || !reason) {
    return res.status(400).json({ error: "Patient, date, time, clinician, and reason are required." });
  }
  const store = loadStore();
  if (!patientById(store, patientId)) {
    return res.status(400).json({ error: "Choose a patient from the seeded list." });
  }
  store.appointments.push({
    id: `a-${Date.now()}`,
    patientId,
    date,
    time,
    clinician,
    reason,
    reminderStatus: date === store.today ? "due" : "scheduled",
    visitStatus: "scheduled",
  });
  saveStore(store);
  res.status(201).json(homePayload(store));
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED_PATH, STORE_PATH);
  res.json(homePayload(loadStore()));
});

app.listen(PORT, "0.0.0.0", () => {
  loadStore();
  console.log(`Care Appointment Reminder running at http://localhost:${PORT}`);
});
