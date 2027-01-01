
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
            if (char === "\r" && text[i + 1] === "\n") i++;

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
                (values[index] ?? "").trim()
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
    const response = await fetch("/api/services");

    if (!response.ok) {
        throw new Error("Could not load services from the API.");
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid service API response.");
    }

    return result.data;
}

async function loadJSON() {
    const response = await fetch(DATA_JSON);

    if (!response.ok) {
        throw new Error("Could not load mock-input.json.");
    }

    const data = await response.json();

    if (Array.isArray(data)) return data;

    if (data && Array.isArray(data.records)) return data.records;

    if (data && Array.isArray(data.services)) return data.services;

    throw new Error("Invalid mock JSON format.");
}

async function loadServiceData() {
    const serviceList = document.getElementById("service-list");
    const mockList = document.getElementById("mock-data-list");
    const selection = document.getElementById("service-selection");

    if (serviceList) {
        serviceList.innerHTML =
            '<p class="empty-state">Loading services from API...</p>';
    }

    if (mockList) {
        mockList.innerHTML =
            '<p class="empty-state">Loading mock input records...</p>';
    }

    const [apiResult, jsonResult] = await Promise.allSettled([
        loadCSV(),
        loadJSON()
    ]);

    if (apiResult.status === "fulfilled") {
        serviceRecords = apiResult.value;
    } else {
        serviceRecords = [];
    }

    if (serviceList) {
        if (apiResult.status === "fulfilled") {
            serviceList.innerHTML = serviceRecords.length
                ? serviceRecords.map(serviceCard).join("")
                : '<p class="empty-state">No service records found.</p>';
        } else {
            serviceList.innerHTML =
                `<p class="empty-state">${escapeHTML(apiResult.reason.message)}</p>`;
        }
    }

    if (mockList) {
        if (jsonResult.status === "fulfilled") {
            const records = jsonResult.value;

            mockList.innerHTML = records.length
                ? records.map(serviceCard).join("")
                : '<p class="empty-state">No mock input records found.</p>';
        } else {
            mockList.innerHTML =
                `<p class="empty-state">${escapeHTML(jsonResult.reason.message)}</p>`;
        }
    }

    if (selection) {
        if (serviceRecords.length) {
            selection.innerHTML =
                '<option value="">Select a Service</option>' +
                serviceRecords.map((record, index) => `
                    <option value="${index}">
                        ${escapeHTML(record.name)} — ₹${escapeHTML(record.price)}
                    </option>
                `).join("");
        } else {
            selection.innerHTML =
                '<option value="">Service data unavailable</option>';
        }
    }

    updateTimeSlots();
}

function updateTimeSlots() {
    const selection = document.getElementById("service-selection");
    const slotSelect = document.getElementById("time-slot");

    if (!selection || !slotSelect) return;

    const record = serviceRecords[Number(selection.value)];

    if (!record || !selection.value) {
        slotSelect.innerHTML =
            '<option value="">Select a service first</option>';
        return;
    }

    const slot = String(record.available_slot ?? "").trim();

    if (!slot) {
        slotSelect.innerHTML =
            '<option value="">No available slot</option>';
        return;
    }

    slotSelect.innerHTML = `
        <option value="${escapeHTML(slot)}">
            ${escapeHTML(slot)}
        </option>
    `;
}

function showFieldError(input, message) {
    if (!input) return;

    const group = input.closest(".form-group") || input.parentElement;

    if (!group) return;

    let error = group.querySelector(".field-error");

    if (!error) {
        error = document.createElement("small");
        error.className = "field-error";
        error.id = `${input.id}-error`;
        group.appendChild(error);
    }

    error.textContent = message;
    error.style.color = "#dc2626";
    error.style.display = "block";
    error.style.fontSize = "13px";
    error.style.marginTop = "5px";

    input.style.border = "1px solid #dc2626";
    input.style.outlineColor = "#dc2626";
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", error.id);
}

function clearFieldError(input) {
    if (!input) return;

    const group = input.closest(".form-group") || input.parentElement;

    if (!group) return;

    const error = group.querySelector(".field-error");

    if (error) error.remove();

    input.style.border = "";
    input.style.outlineColor = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
}

function validateBookingForm() {
    const fields = {
        name: document.getElementById("customer-name"),
        email: document.getElementById("customer-email"),
        phone: document.getElementById("customer-phone"),
        service: document.getElementById("service-selection"),
        date: document.getElementById("booking-date"),
        time: document.getElementById("time-slot")
    };

    if (Object.values(fields).some(field => !field)) {
        return false;
    }

    let valid = true;

    Object.values(fields).forEach(clearFieldError);

    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const phone = fields.phone.value.trim();
    const service = fields.service.value;
    const date = fields.date.value;
    const time = fields.time.value;

    if (!name) {
        showFieldError(fields.name, "Please enter your name.");
        valid = false;
    } else if (name.length < 2) {
        showFieldError(fields.name, "Name must contain at least 2 characters.");
        valid = false;
    }

    if (!email) {
        showFieldError(fields.email, "Please enter your email address.");
        valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError(fields.email, "Please enter a valid email address.");
        valid = false;
    }

    if (!phone) {
        showFieldError(fields.phone, "Please enter your phone number.");
        valid = false;
    } else if (!/^\d{10}$/.test(phone)) {
        showFieldError(fields.phone, "Enter a valid 10-digit phone number.");
        valid = false;
    }

    const selectedRecord = serviceRecords[Number(service)];

    if (!service || !selectedRecord) {
        showFieldError(fields.service, "Please select a valid service.");
        valid = false;
    }

    if (!date) {
        showFieldError(fields.date, "Please select a booking date.");
        valid = false;
    } else {
        const selectedDate = new Date(`${date}T00:00:00`);
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        if (Number.isNaN(selectedDate.getTime())) {
            showFieldError(fields.date, "Please enter a valid date.");
            valid = false;
        } else if (selectedDate < today) {
            showFieldError(fields.date, "Past dates are not allowed.");
            valid = false;
        }
    }

    if (!time) {
        showFieldError(fields.time, "Please select an available time slot.");
        valid = false;
    } else if (
        selectedRecord &&
        time !== String(selectedRecord.available_slot ?? "").trim()
    ) {
        showFieldError(fields.time, "Please select a valid available time slot.");
        valid = false;
    }

    return valid;
}

function validateSingleField(input) {
    if (!input) return;

    const value = input.value.trim();
    let error = "";

    switch (input.id) {
        case "customer-name":
            if (!value) {
                error = "Please enter your name.";
            } else if (value.length < 2) {
                error = "Name must contain at least 2 characters.";
            }
            break;

        case "customer-email":
            if (!value) {
                error = "Please enter your email address.";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                error = "Please enter a valid email address.";
            }
            break;

        case "customer-phone":
            if (!value) {
                error = "Please enter your phone number.";
            } else if (!/^\d{10}$/.test(value)) {
                error = "Enter a valid 10-digit phone number.";
            }
            break;

        case "service-selection":
            if (!value || !serviceRecords[Number(value)]) {
                error = "Please select a valid service.";
            }
            break;

        case "booking-date":
            if (!value) {
                error = "Please select a booking date.";
            } else {
                const selectedDate = new Date(`${value}T00:00:00`);
                const today = new Date();

                today.setHours(0, 0, 0, 0);

                if (Number.isNaN(selectedDate.getTime())) {
                    error = "Please enter a valid date.";
                } else if (selectedDate < today) {
                    error = "Past dates are not allowed.";
                }
            }
            break;

        case "time-slot": {
            const selection = document.getElementById("service-selection");
            const selectedRecord = selection
                ? serviceRecords[Number(selection.value)]
                : null;

            if (!value) {
                error = "Please select an available time slot.";
            } else if (
                selectedRecord &&
                value !== String(selectedRecord.available_slot ?? "").trim()
            ) {
                error = "Please select a valid available time slot.";
            }
            break;
        }
    }

    if (error) {
        showFieldError(input, error);
    } else {
        clearFieldError(input);
    }
}

function readBookings() {
    try {
        const bookings = JSON.parse(
            localStorage.getItem("swynexBookings") || "[]"
        );

        return Array.isArray(bookings) ? bookings : [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    try {
        localStorage.setItem("swynexBookings", JSON.stringify(bookings));
        return true;
    } catch {
        return false;
    }
}

function renderBookings() {
    const container = document.getElementById("booking-list");

    if (!container) return;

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
            <button
                class="btn cancel-booking"
                type="button"
                data-index="${index}"
                aria-label="Remove booking ${escapeHTML(booking.bookingId)} from this browser"
            >
                Remove Booking
            </button>
        </article>
    `).join("");

    container.querySelectorAll(".cancel-booking").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            const current = readBookings();

            if (!Number.isInteger(index) || index < 0 || index >= current.length) {
                return;
            }

            current.splice(index, 1);

            if (saveBookings(current)) {
                renderBookings();
            } else {
                alert("Unable to update booking history in this browser.");
            }
        });
    });
}

function setupBookingForm() {
    const form = document.getElementById("booking-form");

    if (!form) return;

    form.noValidate = true;

    const dateInput = document.getElementById("booking-date");
    const serviceInput = document.getElementById("service-selection");
    const timeInput = document.getElementById("time-slot");
    const message = document.getElementById("booking-message");

    if (dateInput) {
        const today = new Date();

        dateInput.min = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
    }

    if (serviceInput) {
        serviceInput.addEventListener("change", () => {
            updateTimeSlots();
            clearFieldError(serviceInput);
            clearFieldError(timeInput);
        });
    }

    const validationFields = [
        "customer-name",
        "customer-email",
        "customer-phone",
        "service-selection",
        "booking-date",
        "time-slot"
    ];

    validationFields.forEach(id => {
        const input = document.getElementById(id);

        if (!input) return;

        input.addEventListener("input", () => {
            validateSingleField(input);
        });

        input.addEventListener("change", () => {
            validateSingleField(input);
        });
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (message) {
            message.textContent = "";
            message.style.color = "";
        }

        if (!validateBookingForm()) {
            const firstError = form.querySelector('[aria-invalid="true"]');

            if (firstError) firstError.focus();

            return;
        }

        const selected = serviceRecords[Number(serviceInput.value)];

        const booking = {
            customerName: document.getElementById("customer-name").value.trim(),
            customerEmail: document.getElementById("customer-email").value.trim(),
            customerPhone: document.getElementById("customer-phone").value.trim(),
            serviceId: selected.service_id,
            date: dateInput.value,
            time: timeInput.value,
            specialRequests:
                document.getElementById("special-requests")?.value.trim() || ""
        };

        const submitButton = form.querySelector('[type="submit"]');
        const originalText = submitButton?.textContent ?? "Submit Booking";

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            if (message) {
                message.textContent = "Submitting your booking...";
                message.style.color = "#2563eb";
            }

            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(booking)
            });

            let result;

            try {
                result = await response.json();
            } catch {
                throw new Error("The server returned an invalid response.");
            }

            if (!response.ok || !result.success || !result.data) {
                throw new Error(result.message || "Booking submission failed.");
            }

            const savedBooking = {
                bookingId: result.data.bookingId,
                name: result.data.customerName,
                email: result.data.customerEmail,
                phone: result.data.customerPhone,
                serviceName: result.data.serviceName,
                serviceId: result.data.serviceId,
                date: result.data.date,
                time: result.data.time,
                price: result.data.price,
                requests: result.data.specialRequests || ""
            };

            const existingBookings = readBookings();
            existingBookings.push(savedBooking);

            const locallySaved = saveBookings(existingBookings);

            form.reset();
            updateTimeSlots();

            validationFields.forEach(id => {
                clearFieldError(document.getElementById(id));
            });

            if (message) {
                message.textContent = locallySaved
                    ? `Booking successful! Your Booking ID is ${savedBooking.bookingId}.`
                    : `Booking successful! Your Booking ID is ${savedBooking.bookingId}. Booking history could not be saved in this browser.`;

                message.style.color = locallySaved ? "#15803d" : "#b45309";
            }

            renderBookings();

        } catch (error) {
            if (message) {
                message.textContent =
                    error.message || "Unable to submit booking. Please try again.";

                message.style.color = "#dc2626";
            }
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = originalText;
            }
        }
    });
}

function setupContactForm() {
    const form = document.getElementById("contact-form");

    if (!form) return;

    const status = document.getElementById("contact-message-status");

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        if (status) {
            status.textContent =
                "Thank you! Your message has been recorded for this demo.";

            status.style.color = "#15803d";
        }

        form.reset();
    });
}

function setupSignupForm() {
    const form = document.getElementById("signup-form");

    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const passwordInput = document.getElementById("signup-password");
        const confirmInput = document.getElementById("confirm-password");
        const message = document.getElementById("signup-message");

        if (!form.reportValidity()) return;

        const password = passwordInput.value;
        const confirm = confirmInput.value;

        if (password !== confirm) {
            if (message) {
                message.textContent =
                    "Password and Confirm Password must match.";

                message.style.color = "#dc2626";
            }

            confirmInput.focus();
            return;
        }

        const user = {
            name: document.getElementById("signup-name").value.trim(),
            email: document.getElementById("signup-email").value.trim(),
            phone: document.getElementById("signup-phone").value.trim(),
            password
        };

        try {
            localStorage.setItem("swynexDemoUser", JSON.stringify(user));

            if (message) {
                message.textContent =
                    "Demo account created. You can now login.";

                message.style.color = "#15803d";
            }

            form.reset();

        } catch {
            if (message) {
                message.textContent =
                    "Unable to create the demo account in this browser.";

                message.style.color = "#dc2626";
            }
        }
    });
}

function setupLoginForm() {
    const form = document.getElementById("login-form");

    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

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
            if (message) {
                message.textContent =
                    `Welcome, ${user.name}! Demo login successful.`;

                message.style.color = "#15803d";
            }
        } else {
            if (message) {
                message.textContent =
                    "Demo login details not found. Create an account first.";

                message.style.color = "#dc2626";
            }
        }
    });
}

function setupNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");

    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");

        toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupBookingForm();
    loadServiceData();
    renderBookings();
    setupContactForm();
    setupSignupForm();
    setupLoginForm();
});
