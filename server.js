
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5500;
const DATA_FILE = path.join(__dirname, "practice-data.csv");

let bookings = [];

const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

function sendJSON(response, statusCode, data) {
    response.writeHead(statusCode, {
        "Content-Type": "application/json"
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
        } else if ((character === "\n" || character === "\r") && !insideQuotes) {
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

    row.push(value.trim());

    if (row.some(item => item !== "")) {
        rows.push(row);
    }

    if (rows.length < 2) {
        return [];
    }

    const headers = rows[0];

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
    return parseCSV(csvText);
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

function handleBookings(request, response) {
    let body = "";

    request.on("data", chunk => {
        body += chunk;

        if (body.length > 1000000) {
            request.destroy();
        }
    });

    request.on("end", () => {
        try {
            const booking = JSON.parse(body);

            const requiredFields = [
                "customerName",
                "customerEmail",
                "customerPhone",
                "serviceId",
                "date",
                "time"
            ];

            const missingFields = requiredFields.filter(field => {
                return !String(booking[field] ?? "").trim();
            });

            if (missingFields.length > 0) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide all required booking details.",
                    missingFields
                });
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(booking.customerEmail)) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid email address."
                });
            }

            const phonePattern = /^\d{10}$/;

            if (!phonePattern.test(booking.customerPhone)) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid 10-digit phone number."
                });
            }

            const services = getServices();

            const selectedService = services.find(service => {
                return String(service.service_id) === String(booking.serviceId);
            });

            if (!selectedService) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Selected service is not available."
                });
            }

            const bookingDate = new Date(`${booking.date}T00:00:00`);

            if (Number.isNaN(bookingDate.getTime())) {
                return sendJSON(response, 400, {
                    success: false,
                    message: "Please provide a valid booking date."
                });
            }

            const newBooking = {
                bookingId: "SWX-" + Date.now(),
                ...booking,
                serviceName: selectedService.name,
                price: selectedService.price,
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
                message: "Invalid booking data."
            });
        }
    });
}

function serveWebsite(request, response) {
    const requestPath = decodeURIComponent(
        request.url.split("?")[0]
    );

    const requestedFile = requestPath === "/"
        ? "index.html"
        : requestPath.slice(1);

    const filePath = path.resolve(__dirname, requestedFile);

    if (!filePath.startsWith(path.resolve(__dirname) + path.sep)) {
        response.writeHead(403);
        return response.end("Forbidden");
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            response.writeHead(404, {
                "Content-Type": "text/plain"
            });

            return response.end("File not found.");
        }

        const extension = path.extname(filePath).toLowerCase();

        response.writeHead(200, {
            "Content-Type": mimeTypes[extension] || "application/octet-stream"
        });

        response.end(content);
    });
}

const server = http.createServer((request, response) => {
    if (request.method === "GET" && request.url === "/api/services") {
        return handleServices(response);
    }

    if (request.method === "POST" && request.url === "/api/bookings") {
        return handleBookings(request, response);
    }

    if (request.method === "GET") {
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
