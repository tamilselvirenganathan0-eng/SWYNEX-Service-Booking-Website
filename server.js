
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5500;
const DATA_FILE = path.join(__dirname, "practice-data.csv");
const ROOT_DIRECTORY = path.resolve(__dirname);
const MAX_REQUEST_SIZE = 1000000;

let bookings = [];
let bookingCounter = 0;

const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".csv": "text/csv; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".webp": "image/webp"
};

function sendJSON(response, statusCode, data) {
    if (response.headersSent || response.writableEnded) return;

    response.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
    });

    response.end(JSON.stringify(data));
}

function parseCSV(text) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const character = text[i];

        if (character === '"') {
            if (insideQuotes && text[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (character === "," && !insideQuotes) {
            row.push(value.trim());
            value = "";
        } else if (
            (character === "\n" || character === "\r") &&
            !insideQuotes
        ) {
            if (character === "\r" && text[i + 1] === "\n") {
                i++;
            }

            row.push(value.trim());

            if (row.some(item => item !== "")) {
                rows.push(row);
            }

            row = [];
            value = "";
        } else {
            value += character;
        }
    }

    if (value.length || row.length) {
        row.push(value.trim());

        if (row.some(item => item !== "")) {
            rows.push(row);
        }
    }

    if (insideQuotes) {
        throw new Error("Invalid CSV format: unclosed quotation mark.");
    }

    if (rows.length < 2) {
        return [];
    }

    const headers = rows[0].map(header => header.trim());

    if (headers.some(header => !header)) {
        throw new Error("CSV contains an empty column heading.");
    }

    if (new Set(headers).size !== headers.length) {
        throw new Error("CSV contains duplicate column headings.");
    }

    return rows.slice(1).map(values => {
        const record = {};

        headers.forEach((header, index) => {
            record[header] = values[index] ?? "";
        });

        return record;
    });
}

function getServices() {
    if (!fs.existsSync(DATA_FILE)) {
        throw new Error("Practice data file not found.");
    }

    const csvText = fs.readFileSync(DATA_FILE, "utf8");
    const services = parseCSV(csvText);

    const requiredColumns = [
        "service_id",
        "name",
        "duration_min",
        "price",
        "available_slot"
    ];

    if (!services.length) {
        throw new Error("No service records found in the CSV file.");
    }

    const headers = Object.keys(services[0]);

    const missingColumns = requiredColumns.filter(
        column => !headers.includes(column)
    );

    if (missingColumns.length) {
        throw new Error(
            `Missing CSV columns: ${missingColumns.join(", ")}`
        );
    }

    return services;
}

function handleServices(response) {
    try {
        const services = getServices();

        sendJSON(response, 200, {
            success: true,
            count: services.length,
            data: services
        });
    } catch (error) {
        sendJSON(response, 500, {
            success: false,
            message: error.message
        });
    }
}

function isValidDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const date = new Date(`${dateString}T00:00:00`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === dateString;
}

function isPastDate(dateString) {
    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    return dateString < todayString;
}

function handleBookings(request, response) {
    let body = "";
    let requestTooLarge = false;

    request.on("data", chunk => {
        if (requestTooLarge) return;

        body += chunk.toString();

        if (Buffer.byteLength(body, "utf8") > MAX_REQUEST_SIZE) {
            requestTooLarge = true;

            sendJSON(response, 413, {
                success: false,
                message: "Booking request is too large."
            });

            request.resume();
        }
    });

    request.on("end", () => {
        if (requestTooLarge || response.writableEnded) return;

        try {
            const booking = JSON.parse(body);

            if (
                !booking ||
                typeof booking !== "object" ||
                Array.isArray(booking)
            ) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Invalid booking data."
                });
            }

            const requiredFields = [
                "customerName",
                "customerEmail",
                "customerPhone",
                "serviceId",
                "date",
                "time"
            ];

            const missingFields = requiredFields.filter(field => {
                return (
                    booking[field] === undefined ||
                    booking[field] === null ||
                    !String(booking[field]).trim()
                );
            });

            if (missingFields.length) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide all required booking details.",
                    missingFields
                });
            }

            const customerName = String(booking.customerName).trim();
            const customerEmail = String(booking.customerEmail).trim();
            const customerPhone = String(booking.customerPhone).trim();
            const serviceId = String(booking.serviceId).trim();
            const date = String(booking.date).trim();
            const time = String(booking.time).trim();
            const specialRequests = String(
                booking.specialRequests ?? ""
            ).trim();

            if (customerName.length < 2 || customerName.length > 100) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Name must contain between 2 and 100 characters."
                });
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (
                customerEmail.length > 254 ||
                !emailPattern.test(customerEmail)
            ) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid email address."
                });
            }

            const phonePattern = /^\d{10}$/;

            if (!phonePattern.test(customerPhone)) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid 10-digit phone number."
                });
            }

            if (specialRequests.length > 1000) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Special requests cannot exceed 1000 characters."
                });
            }

            if (!isValidDate(date)) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid booking date."
                });
            }

            if (isPastDate(date)) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Past booking dates are not allowed."
                });
            }

            const services = getServices();

            const selectedService = services.find(service => {
                return String(service.service_id).trim() === serviceId;
            });

            if (!selectedService) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Selected service is not available."
                });
            }

            const availableSlot = String(
                selectedService.available_slot ?? ""
            ).trim();

            if (!availableSlot || time !== availableSlot) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Selected time slot is not available."
                });
            }

            bookingCounter++;

            const newBooking = {
                bookingId: `SWX-${Date.now()}-${bookingCounter}`,
                customerName,
                customerEmail,
                customerPhone,
                serviceId,
                serviceName: selectedService.name,
                date,
                time,
                price: selectedService.price,
                specialRequests,
                status: "Confirmed",
                createdAt: new Date().toISOString()
            };

            bookings.push(newBooking);

            sendJSON(response, 201, {
                success: true,
                message: "Booking submitted successfully.",
                data: newBooking
            });

        } catch (error) {
            sendJSON(response, 400, {
                success: false,
                message: error instanceof SyntaxError
                    ? "Invalid JSON request body."
                    : error.message || "Invalid booking data."
            });
        }
    });

    request.on("error", () => {
        sendJSON(response, 400, {
            success: false,
            message: "Unable to read booking request."
        });
    });
}

function serveWebsite(request, response) {
    let requestPath;

    try {
        requestPath = decodeURIComponent(
            new URL(request.url, `http://${request.headers.host || "localhost"}`).pathname
        );
    } catch {
        response.writeHead(400, {
            "Content-Type": "text/plain; charset=utf-8"
        });

        return response.end("Invalid request URL.");
    }

    const requestedFile = requestPath === "/"
        ? "index.html"
        : requestPath.replace(/^\/+/, "");

    const filePath = path.resolve(ROOT_DIRECTORY, requestedFile);

    if (
        filePath !== ROOT_DIRECTORY &&
        !filePath.startsWith(ROOT_DIRECTORY + path.sep)
    ) {
        response.writeHead(403, {
            "Content-Type": "text/plain; charset=utf-8"
        });

        return response.end("Forbidden.");
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            const statusCode = error.code === "ENOENT" ? 404 : 500;

            response.writeHead(statusCode, {
                "Content-Type": "text/plain; charset=utf-8"
            });

            return response.end(
                statusCode === 404
                    ? "File not found."
                    : "Unable to read requested file."
            );
        }

        const extension = path.extname(filePath).toLowerCase();

        response.writeHead(200, {
            "Content-Type": mimeTypes[extension] ||
                "application/octet-stream",
            "X-Content-Type-Options": "nosniff"
        });

        response.end(content);
    });
}

const server = http.createServer((request, response) => {
    const requestPath = request.url.split("?")[0];

    if (request.method === "GET" && requestPath === "/api/services") {
        return handleServices(response);
    }

    if (request.method === "POST" && requestPath === "/api/bookings") {
        return handleBookings(request, response);
    }

    if (request.method === "GET" || request.method === "HEAD") {
        return serveWebsite(request, response);
    }

    sendJSON(response, 405, {
        success: false,
        message: "Method not allowed."
    });
});

server.listen(PORT, () => {
    console.log(`SWYNEX server running at http://localhost:${PORT}`);
});

server.on("error", error => {
    if (error.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is already in use.`);
    } else {
        console.error("Server error:", error.message);
    }
});

