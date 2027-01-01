# SWYNEX – Service Booking Website

## 1. Project Overview

SWYNEX is a responsive service booking website developed to help users explore available services, view service details, and submit service bookings conveniently.

The project integrates a simulated backend API developed using Node.js to retrieve service information and process booking requests.

The website includes service listings, booking forms, user login and signup pages, contact information, and a booking management section.

## 2. Project Objectives

- Develop responsive web pages using HTML, CSS, and JavaScript.
- Retrieve service catalogue information from CSV data through a mock API.
- Load sample input records from a JSON file.
- Integrate frontend pages with backend API endpoints.
- Implement booking submission using HTTP POST requests.
- Display loading, success, and error messages.
- Validate required booking fields and user inputs.
- Perform frontend and backend validation.
- Test normal, empty-input, and constraint-violation scenarios.
- Document implementation details, assumptions, limitations, and validation results.

## 3. Technologies and Tools Used

| Technology / Tool | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality and validation |
| Node.js | Local backend server |
| HTTP Module | Mock API implementation |
| Fetch API | Frontend and backend communication |
| CSV | Service catalogue data |
| JSON | Mock input data |
| localStorage | Demo booking history and account information |
| Visual Studio Code | Code editing |
| PowerShell | Server execution and API testing |
| Web Browser | Website testing |

## 4. Project Structure

```text
SWYNEX-Service-Booking-Website/
│
├── index.html
├── services.html
├── booking.html
├── my-bookings.html
├── about.html
├── contact.html
├── login.html
├── signup.html
│
├── style.css
├── script.js
├── server.js
│
├── practice-data.csv
├── mock-input.json
├── README.md
│
└── Screenshots/
    ├── T01-successful-booking.png
    ├── T02-empty-form-validation.png
    └── T03-invalid-input-validation.png
```

## 5. Setup and Execution Instructions

### Prerequisites

- Visual Studio Code
- Node.js
- Modern web browser
- PowerShell or an integrated terminal

### Steps to Run the Project

1. Open the SWYNEX project folder in Visual Studio Code.
2. Open the integrated terminal.
3. Ensure that all required HTML, CSS, JavaScript, CSV, and JSON files are available in the project directory.
4. Start the backend server using:

   ```bash
   node server.js
   ```

5. Wait until the server displays the running message:

   ```text
   SWYNEX server running at http://localhost:5500
   ```

6. Open a web browser.
7. Visit:

   ```text
   http://localhost:5500
   ```

8. Navigate through the website to explore services and test the booking functionality.

**Important:** The project should be accessed through the Node.js server rather than opening the HTML files directly, because the frontend communicates with the backend API.

## 6. Input Data

The project uses two sample data files.

### practice-data.csv

Contains the service catalogue with the following fields:

- `service_id`
- `name`
- `duration_min`
- `price`
- `available_slot`

The CSV file acts as the primary source for service information retrieved by the backend API.

### mock-input.json

Contains sample JSON input records used for demonstration and testing.

The JSON data is loaded separately by the frontend and displayed as mock input records.

The supplied sample data is intended for local development and does not contain real customer records.

## 7. Mock API Integration

A simulated backend API was developed using Node.js and the built-in HTTP module.

The frontend communicates with the backend using the JavaScript Fetch API.

### API Endpoints

| HTTP Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/services` | Retrieves service records from the CSV file |
| POST | `/api/bookings` | Receives and processes booking requests |

### GET /api/services

The endpoint:

- Reads service records from `practice-data.csv`.
- Parses CSV records into structured JavaScript objects.
- Converts the service information into a JSON response.
- Returns the service catalogue to the frontend.
- Provides an error response if the data file is unavailable or invalid.

### POST /api/bookings

The endpoint:

- Receives booking information in JSON format.
- Checks all required booking fields.
- Validates customer name, email, and phone number.
- Validates the booking date.
- Prevents past-date bookings.
- Verifies whether the selected service exists.
- Checks whether the requested time slot matches the service's available slot.
- Generates a unique booking reference.
- Returns a success or error response.

### Frontend Integration

The frontend uses the Fetch API to communicate with the backend.

Loading indicators are displayed while service data is retrieved and booking requests are submitted.

Success and error messages provide feedback to users during the booking process.

## 8. Booking Workflow

1. The user opens the service listing page.
2. Service information is retrieved through the mock API.
3. The frontend displays the available services.
4. The user selects a service.
5. The user enters the required booking details.
6. The frontend validates the booking form.
7. Valid booking information is sent to the backend using an HTTP POST request.
8. The backend performs additional validation.
9. The backend processes the valid booking request and generates a booking ID.
10. The frontend displays the booking confirmation.
11. Booking details are stored in browser localStorage for demonstration.
12. Saved booking information is displayed in the booking management section.

## 9. Validation and Testing

The booking functionality was tested using normal input, missing input, and invalid input scenarios.

### Validation Test Cases

| Test ID | Test Scenario | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| T01 | Valid booking submission | Booking should be submitted successfully and confirmation should be displayed. | Booking submission was successful and a booking confirmation was returned. | Passed |
| T02 | Empty form submission | Required fields should display individual validation errors and prevent submission. | Validation errors appeared for the required fields. | Passed |
| T03 | Invalid phone and email inputs | Invalid phone and email inputs should display validation errors and prevent submission. | Separate validation errors were displayed for invalid phone and email inputs. | Passed |

### Validation Evidence

Screenshots captured during the validation process are stored in the `Screenshots` folder.

- T01 – Successful booking submission.
- T02 – Empty form validation errors.
- T03 – Invalid phone and email validation errors.

## 10. Assumptions

- The project is developed for educational and demonstration purposes.
- The service catalogue contains sample data.
- The backend runs locally using Node.js.
- The API endpoints simulate service retrieval and booking operations.
- The available service slot is obtained from the supplied CSV data.
- No external payment processing service is integrated.
- Booking records are not stored in a permanent database.
- User account functionality is provided as a frontend demonstration.

## 11. Limitations

- The backend uses in-memory storage for booking records.
- Server-side booking records are lost when the Node.js server restarts.
- Browser localStorage is used to display saved booking information.
- Browser localStorage data is specific to the browser and device.
- User authentication is a frontend demonstration and is not production-grade secure authentication.
- Demo account passwords are stored in browser localStorage and are not securely protected.
- Removing a booking from the browser history does not cancel the server-side booking record.
- The contact form displays a demonstration confirmation and does not send an actual email.
- No real payment gateway is integrated.
- No production database or cloud backend is configured.
- The API is intended for local testing and demonstration only.

## 12. Accessibility and Responsive Design

The website incorporates the following accessibility and responsive design features:

- Semantic HTML structure.
- Descriptive navigation links.
- Form labels and input fields.
- Keyboard focus indicators.
- Accessible form validation feedback.
- Responsive layouts for desktop, tablet, and mobile screens.
- Readable text and consistent color combinations.
- Navigation menu support for smaller screens.

## 13. Conclusion

The SWYNEX Service Booking Website demonstrates the integration of a responsive frontend with a simulated backend API.

The project includes CSV-based service data retrieval, JSON input handling, booking submission through API requests, frontend and backend validation, and booking confirmation.

The implementation demonstrates the basic workflow of a service booking application in a local development environment.

The validation scenarios help demonstrate the handling of normal inputs, missing information, and invalid customer details.

## 14. Author and Submission

**Project Name:** SWYNEX – Service Booking Website

**Project Type:** Responsive Web Development with Mock API Integration

**Repository:** [SWYNEX – Service Booking Website](https://github.com/tamilselvirenganathan0-eng/SWYNEX-Service-Booking-Website/tree/main)

### Submission Includes

- Responsive website source files.
- Node.js backend server.
- CSV and JSON sample input files.
- Mock API integration.
- Frontend and backend validation.
- README documentation.
- Validation test evidence screenshots.