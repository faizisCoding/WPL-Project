const BASE_URL = "http://localhost:8000";
const CALENDAR_ID = 1;

// Load user from localStorage
let USER_ID = localStorage.getItem("user_id") || "1";

// Set dropdown value on load
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("userSelect").value = USER_ID;
    loadEvents();
});

// Change user
function changeUser() {
    const selected = document.getElementById("userSelect").value;
    localStorage.setItem("user_id", selected);
    location.reload();
}

// Load events
async function loadEvents() {
    const res = await fetch(`${BASE_URL}/events/${USER_ID}/`);
    const data = await res.json();

    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    if (data.length === 0) {
        calendar.innerHTML = "<p>No events</p>";
        return;
    }

    data.forEach(e => {
        const div = document.createElement("div");
        div.className = "event";

        // Buttons only for admin (User 1)
        let buttons = "";
        if (USER_ID == "1") {
            buttons = `
                <button onclick="editEvent(${e.id})">Edit</button>
                <button onclick="deleteEvent(${e.id})">Delete</button>
            `;
        }

        div.innerHTML = `
            <strong>${e.title}</strong><br>
            ${e.date}<br>
            <small>${e.calendar}</small><br>
            ${buttons}
        `;

        calendar.appendChild(div);
    });
}

// Add event
async function addEvent() {
    const title = document.getElementById("title").value;
    const date = document.getElementById("date").value;

    await fetch(`${BASE_URL}/create-event/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: USER_ID,
            calendar_id: CALENDAR_ID,
            title: title,
            date: date
        })
    });

    loadEvents();
}

// Delete event
async function deleteEvent(id) {
    await fetch(`${BASE_URL}/delete-event/${id}/`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: USER_ID
        })
    });

    loadEvents();
}

// Edit event
async function editEvent(id) {
    const newTitle = prompt("New title:");
    const newDate = prompt("New date (YYYY-MM-DD):");

    await fetch(`${BASE_URL}/edit-event/${id}/`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: USER_ID,
            title: newTitle,
            date: newDate
        })
    });

    loadEvents();
}