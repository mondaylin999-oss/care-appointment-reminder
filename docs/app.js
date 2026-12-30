const banner = document.getElementById("banner");
let home = null;

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function card(appointment, withActions) {
  const closed = appointment.visitStatus === "missed" || appointment.visitStatus === "completed";
  const actions = withActions && !closed
    ? `<div class="actions">
        <button type="button" data-remind="${appointment.id}">Mark reminder sent</button>
        <button type="button" class="secondary" data-confirm="${appointment.id}">Confirm visit</button>
        <button type="button" class="danger" data-missed="${appointment.id}">Mark missed</button>
      </div>`
    : `<span class="meta status-text">${appointment.visitStatus}</span>`;
  return `
    <article class="card visit-${appointment.visitStatus}" data-appt="${appointment.id}">
      <div class="card-time">
        <strong>${appointment.time}</strong>
        <div class="meta">${appointment.date}</div>
      </div>
      <div class="card-body">
        <div class="card-title">
          <strong>${appointment.patientName}</strong>
          <span class="reason">${appointment.reason}</span>
        </div>
        <div class="meta">${appointment.clinician} · caregiver ${appointment.caregiver}</div>
        <div class="badges">
          <span class="badge ${appointment.reminderStatus}">reminder ${appointment.reminderStatus}</span>
          <span class="badge ${appointment.visitStatus}">${appointment.visitStatus}</span>
        </div>
      </div>
      ${actions}
    </article>
  `;
}

function render() {
  const clinicMeta = document.getElementById("clinic-meta");
  clinicMeta.replaceChildren();
  clinicMeta.append(`${home.clinic} · ${home.desk} · `);
  const todayStamp = document.createElement("span");
  todayStamp.className = "nowrap";
  todayStamp.textContent = home.today;
  clinicMeta.append(todayStamp);
  const summary = home.summary;
  document.getElementById("summary").innerHTML = `
    <div class="stat stat-today"><strong>${summary.todayCount}</strong><span>Visits today</span></div>
    <div class="stat stat-due"><strong>${summary.remindersDue}</strong><span>Reminders due</span></div>
    <div class="stat stat-confirmed"><strong>${summary.confirmed}</strong><span>Confirmed today</span></div>
    <div class="stat stat-missed"><strong>${summary.missed}</strong><span>Missed visits</span></div>
  `;
  document.getElementById("today-list").innerHTML = home.todayAppointments
    .map((item) => card(item, true))
    .join("");
  document.getElementById("all-list").innerHTML = home.appointments
    .map((item) => card(item, false))
    .join("");
  document.getElementById("patient-id").innerHTML = home.patients
    .map((patient) => `<option value="${patient.id}">${patient.name}</option>`)
    .join("");
}

async function loadHome() {
  const response = await fetch("/api/home");
  home = await response.json();
  render();
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : "{}",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

document.body.addEventListener("click", async (event) => {
  const remindId = event.target.getAttribute("data-remind");
  const confirmId = event.target.getAttribute("data-confirm");
  const missedId = event.target.getAttribute("data-missed");
  try {
    if (remindId) {
      const result = await post(`/api/appointments/${remindId}/remind`);
      home = result.home;
      showBanner(`Reminder marked sent for ${result.appointment.patientName}.`);
    } else if (confirmId) {
      const result = await post(`/api/appointments/${confirmId}/confirm`);
      home = result.home;
      showBanner(`${result.appointment.patientName} confirmed the visit.`);
    } else if (missedId) {
      const result = await post(`/api/appointments/${missedId}/missed`);
      home = result.home;
      showBanner(`${result.appointment.patientName} marked missed.`);
    } else {
      return;
    }
    render();
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    home = await post("/api/appointments", {
      patientId: document.getElementById("patient-id").value,
      date: document.getElementById("appt-date").value,
      time: document.getElementById("appt-time").value,
      clinician: document.getElementById("appt-clinician").value,
      reason: document.getElementById("appt-reason").value,
    });
    render();
    event.target.reset();
    document.getElementById("appt-date").value = home.today;
    document.getElementById("appt-time").value = "15:00";
    document.getElementById("appt-clinician").value = "Dr. Rao";
    showBanner("Appointment added to the board.");
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  home = await post("/api/reset");
  render();
  showBanner("Demo data restored from the seed file.");
});

loadHome().catch((error) => showBanner(error.message));
