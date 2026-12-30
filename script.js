
const DATA_CSV = "practice-data.csv";
const DATA_JSON = "mock-input.json";

let serviceRecords = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
            if (quoted && text[i + 1] === '"') {
                field += '"';
                i++;
            } else {
                quoted = !quoted;
            }
        } else if (char === "," && !quoted) {
            row.push(field);
            field = "";
        } else if ((char === "\n" || char === "\r") && !quoted) {
            if (char === "\r" && text[i + 1] === "\n") {
                i++;
            }

            row.push(field);

            if (row.some(value => value.trim() !== "")) {
                rows.push(row);
            }

            row = [];
            field = "";
        } else {
            field += char;
        }
    }

    if (field.length || row.length) {
        row.push(field);
        rows.push(row);
    }

    const headers = (rows.shift() || []).map(value => value.trim());

    return rows.map(values =>
        Object.fromEntries(
            headers.map((header, index) => [
                header,
                (values[index] || "").trim()
            ])
        )
    );
}

function serviceCard(record) {
    return `
        <article class="service-card">
            <h3>${escapeHTML(record.name)}</h3>
            <p><strong>Service ID:</strong> ${escapeHTML(record.service_id)}</p>
            <p><strong>Duration:</strong> ${escapeHTML(record.duration_min)} minutes</p>
            <p><strong>Price:</strong> ₹${escapeHTML(record.price)}</p>
            <p><strong>Available Slot:</strong> ${escapeHTML(record.available_slot)}</p>
            <a class="btn" href="booking.html">Book This Service</a>
        </article>
    `;
}

async function loadCSV() {
    const response = await fetch(DATA_CSV);

    if (!response.ok) {
        throw new Error("Could not load practice-data.csv");
    }

    return parseCSV(await response.text());
}

async function loadJSON() {
    const response = await fetch(DATA_JSON);

    if (!response.ok) {
        throw new Error("Could not load mock-input.json");
    }

    const data = await response.json();

    return Array.isArray(data) ? data : data.records || data.services || [];
}

async function loadServiceData() {
    const serviceList = document.getElementById("service-list");
    const mockList = document.getElementById("mock-data-list");
    const selection = document.getElementById("service-selection");

    try {
        const [csvRecords, jsonRecords] = await Promise.all([
            loadCSV(),
            loadJSON()
        ]);

        serviceRecords = csvRecords;

        if (serviceList) {
            serviceList.innerHTML = csvRecords.length
                ? csvRecords.map(serviceCard).join("")
                : '<p class="empty-state">No service records found.</p>';
        }

        if (mockList) {
            mockList.innerHTML = jsonRecords.length
                ? jsonRecords.map(serviceCard).join("")
                : '<p class="empty-state">No mock input records found.</p>';
        }

        if (selection) {
            selection.innerHTML =
                '<option value="">Select a Service</option>' +
                csvRecords.map((record, index) => `
                    <option value="${index}">
                        ${escapeHTML(record.name)} — ₹${escapeHTML(record.price)}
                    </option>
                `).join("");
        }

        updateTimeSlots();

    } catch (error) {
        console.error("Service data loading error:", error);

        if (serviceList) {
            serviceList.innerHTML =
                '<p class="empty-state">Unable to load service data. Check that practice-data.csv is in the website main folder and use VS Code Live Server.</p>';
        }

        if (mockList) {
            mockList.innerHTML =
                '<p class="empty-state">Unable to load mock input data. Check that mock-input.json is in the website main folder.</p>';
        }

        if (selection) {
            selection.innerHTML =
                '<option value="">Service data unavailable</option>';
        }
    }
}

function updateTimeSlots() {
    const selection = document.getElementById("service-selection");
    const slotSelect = document.getElementById("time-slot");

    if (!selection || !slotSelect) {
        return;
    }

    const record = serviceRecords[Number(selection.value)];

    if (!record || !selection.value) {
        slotSelect.innerHTML =
            '<option value="">Select a service first</option>';
        return;
    }

    slotSelect.innerHTML = `
        <option value="${escapeHTML(record.available_slot)}">
            ${escapeHTML(record.available_slot)}
        </option>
    `;
}

function readBookings() {
    try {
        return JSON.parse(localStorage.getItem("swynexBookings") || "[]");
    } catch {
        return [];
    }
}

function renderBookings() {
    const container = document.getElementById("booking-list");

    if (!container) {
        return;
    }

    const bookings = readBookings();

    if (!bookings.length) {
        container.innerHTML = `
            <p class="empty-state">
                Your booking details will appear here after confirming a service booking.
            </p>
        `;
        return;
    }

    container.innerHTML = bookings.map((booking, index) => `
        <article class="booking-card">
            <h3>${escapeHTML(booking.serviceName)}</h3>
            <p><strong>Booking ID:</strong> ${escapeHTML(booking.bookingId)}</p>
            <p><strong>Name:</strong> ${escapeHTML(booking.name)}</p>
            <p><strong>Email:</strong> ${escapeHTML(booking.email)}</p>
            <p><strong>Phone:</strong> ${escapeHTML(booking.phone)}</p>
            <p><strong>Date:</strong> ${escapeHTML(booking.date)}</p>
            <p><strong>Time:</strong> ${escapeHTML(booking.time)}</p>
            <p><strong>Price:</strong> ₹${escapeHTML(booking.price)}</p>
            <p><strong>Status:</strong> Confirmed (Demo)</p>
            <button class="btn cancel-booking" type="button" data-index="${index}">
                Remove Booking
            </button>
        </article>
    `).join("");

    container.querySelectorAll(".cancel-booking").forEach(button => {
        button.addEventListener("click", () => {
            const current = readBookings();

            current.splice(Number(button.dataset.index), 1);

            localStorage.setItem("swynexBookings", JSON.stringify(current));

            renderBookings();
        });
    });
}

function setupBookingForm() {
    const form = document.getElementById("booking-form");

    if (!form) {
        return;
    }

    const dateInput = document.getElementById("booking-date");

    if (dateInput) {
        const today = new Date();

        dateInput.min = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    }

    const selection = document.getElementById("service-selection");

    if (selection) {
        selection.addEventListener("change", updateTimeSlots);
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const selected = serviceRecords[
            Number(document.getElementById("service-selection").value)
        ];

        const message = document.getElementById("booking-message");

        if (!selected) {
            message.textContent = "Please select a valid service.";
            return;
        }

        const booking = {
            bookingId: "SWX-" + Date.now(),
            name: document.getElementById("customer-name").value.trim(),
            email: document.getElementById("customer-email").value.trim(),
            phone: document.getElementById("customer-phone").value.trim(),
            serviceName: selected.name,
            serviceId: selected.service_id,
            date: dateInput.value,
            time: document.getElementById("time-slot").value,
            price: selected.price,
            requests: document.getElementById("special-requests").value.trim()
        };

        const bookings = readBookings();

        bookings.push(booking);

        localStorage.setItem("swynexBookings", JSON.stringify(bookings));

        form.reset();

        updateTimeSlots();

        message.textContent =
            "Booking saved successfully. Open My Bookings to view it.";
    });
}

function setupContactForm() {
    const form = document.getElementById("contact-form");

    if (!form) {
        return;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        document.getElementById("contact-message-status").textContent =
            "Thank you! Your message has been recorded for this demo.";

        form.reset();
    });
}

function setupSignupForm() {
    const form = document.getElementById("signup-form");

    if (!form) {
        return;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const password = document.getElementById("signup-password").value;
        const confirm = document.getElementById("confirm-password").value;
        const message = document.getElementById("signup-message");

        if (password !== confirm) {
            message.textContent =
                "Password and Confirm Password must match.";

            document.getElementById("confirm-password").focus();

            return;
        }

        if (!form.reportValidity()) {
            return;
        }

        localStorage.setItem("swynexDemoUser", JSON.stringify({
            name: document.getElementById("signup-name").value.trim(),
            email: document.getElementById("signup-email").value.trim(),
            phone: document.getElementById("signup-phone").value.trim(),
            password: password
        }));

        message.textContent =
            "Demo account created. You can now login.";

        form.reset();
    });
}

function setupLoginForm() {
    const form = document.getElementById("login-form");

    if (!form) {
        return;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        let user;

        try {
            user = JSON.parse(
                localStorage.getItem("swynexDemoUser") || "null"
            );
        } catch {
            user = null;
        }

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const message = document.getElementById("login-message");

        if (user && user.email === email && user.password === password) {
            message.textContent =
                `Welcome, ${user.name}! Demo login successful.`;
        } else {
            message.textContent =
                "Demo login details not found. Create an account first.";
        }
    });
}

function setupNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");

    if (!toggle || !nav) {
        return;
    }

    toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");

        toggle.setAttribute("aria-expanded", String(open));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    loadServiceData();
    setupBookingForm();
    renderBookings();
    setupContactForm();
    setupSignupForm();
    setupLoginForm();
});

