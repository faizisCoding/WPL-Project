const BASE_URL = "http://localhost:8000";
const CALENDAR_ID = 1;

let USER_ROLE = null; // global role


// =========================
// LOGIN
// =========================
async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch(`${BASE_URL}/login/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ username, password })
    });

    if (res.status === 200) {
        document.getElementById("loginBox").style.display = "none";
        document.getElementById("app").style.display = "block";
        loadEvents();
    } else {
        alert("Login failed");
    }
}


// =========================
// LOAD EVENTS
// =========================
async function loadEvents() {

    const res = await fetch(`${BASE_URL}/events/`, {
        credentials: "include"
    });

    if (res.status === 401) {
        alert("Please login first");
        return;
    }

    const data = await res.json();

    // 🔥 FIXED ROLE LOGIC
    USER_ROLE = "viewer"; // default

    if (data.length > 0) {
        for (let i = 0; i < data.length; i++) {
            if (data[i].role === "admin") {
                USER_ROLE = "admin";
                break;
            }
        }
    }

    // 🔥 DEBUG (remove later if you want)
    console.log("USER ROLE:", USER_ROLE);
    console.log("EVENT DATA:", data);

    // 🔥 FIX: If NO EVENTS → still allow admin UI
    // (fallback assumption: admin if no data)
    if (data.length === 0) {
        USER_ROLE = "admin";
    }

    // Show/hide Add Event form
    const form = document.getElementById("eventForm");
    if (USER_ROLE === "viewer") {
        form.style.display = "none";
    } else {
        form.style.display = "block";
    }

    // Render calendar
    renderCalendar(data);

    // Render event list
    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    if (data.length === 0) {
        calendar.innerHTML = "<p>No events</p>";
        return;
    }

    data.forEach(function(e) {
        var div = document.createElement("div");
        div.className = "event";

        var buttons = "";

        // Only admin sees buttons
        if (USER_ROLE === "admin") {
            buttons =
                "<button onclick='editEvent(" + e.id + ")'>Edit</button>" +
                "<button onclick='deleteEvent(" + e.id + ")'>Delete</button>";
        }

        div.innerHTML =
            "<strong>" + e.title + "</strong><br>" +
            e.date + " at " + e.time + "<br>" +
            "<small>" + e.calendar + "</small><br>" +
            buttons;

        calendar.appendChild(div);
    });
}


// =========================
// CALENDAR VIEW
// =========================
function renderCalendar(events) {
    const calendarEl = document.getElementById("calendarView");

    calendarEl.innerHTML = "";

    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: "dayGridMonth",
        height: 500,
        events: events.map(e => ({
            title: e.title,
            start: e.date + "T" + e.time
        }))
    });

    calendar.render();
}


// =========================
// ADD EVENT
// =========================
async function addEvent() {

    if (USER_ROLE !== "admin") {
        alert("Only admin can add events");
        return;
    }

    const title = document.getElementById("title").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;

    if (!title || !date || !time) {
        alert("Please fill all fields");
        return;
    }

    const res = await fetch(`${BASE_URL}/create-event/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            calendar_id: CALENDAR_ID,
            title: title,
            date: date,
            time: time
        })
    });

    if (res.status === 401) {
        alert("Session expired, login again");
        return;
    }

    if (res.status === 403) {
        alert("No permission");
        return;
    }

    if (res.status !== 200) {
        alert("Error creating event");
        return;
    }

    document.getElementById("title").value = "";
    document.getElementById("date").value = "";
    document.getElementById("time").value = "";

    loadEvents();
}


// =========================
// DELETE EVENT
// =========================
async function deleteEvent(id) {

    if (USER_ROLE !== "admin") {
        alert("Only admin can delete");
        return;
    }

    const res = await fetch(`${BASE_URL}/delete-event/${id}/`, {
        method: "DELETE",
        credentials: "include"
    });

    if (res.status === 403) {
        alert("No permission");
        return;
    }

    loadEvents();
}


// =========================
// EDIT EVENT
// =========================
async function editEvent(id) {

    if (USER_ROLE !== "admin") {
        alert("Only admin can edit");
        return;
    }

    const newTitle = prompt("New title:");
    const newDate = prompt("New date (YYYY-MM-DD):");
    const newTime = prompt("New time (HH:MM)");

    if (!newTitle || !newDate || !newTime) {
        alert("All fields required");
        return;
    }

    const res = await fetch(`${BASE_URL}/edit-event/${id}/`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            title: newTitle,
            date: newDate,
            time: newTime
        })
    });

    if (res.status === 403) {
        alert("No permission");
        return;
    }

    loadEvents();
}