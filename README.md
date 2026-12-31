# SWYNEX – Service Booking Website

## 1. Project Overview

SWYNEX is a responsive service booking website developed to help users explore available services, view service details, and submit service bookings conveniently.

The project integrates a simulated backend API using Node.js to retrieve service information and process booking requests.

The website includes service listings, booking forms, user login and signup pages, contact information, and a booking management section.

## 2. Project Objectives

- Develop responsive service pages using HTML, CSS, and JavaScript.
- Load service catalogue information from CSV data through a mock API.
- Load sample input data from a JSON file.
- Integrate frontend pages with backend API endpoints.
- Implement booking submission using HTTP POST requests.
- Display loading, success, and error messages.
- Validate required booking fields and user inputs.
- Test normal, empty-input, and constraint-violation scenarios.
- Document the implementation and validation results.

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
| Visual Studio Code | Code editing |
| PowerShell | API testing |
| Web Browser | Website testing |

## 4. Project Structure

SWYNEX-Service-Booking-Website/

- index.html
- services.html
- booking.html
- my-bookings.html
- about.html
- contact.html
- login.html
- signup.html
- style.css
- script.js
- server.js
- practice-data.csv
- mock-input.json
- README.md
- Screenshots/

## 5. Setup and Execution Instructions

### Prerequisites

- Visual Studio Code
- Node.js
- Modern web browser

### Steps

1. Open the SWYNEX project folder in Visual Studio Code.
2. Open the integrated terminal.
3. Ensure that the required HTML, CSS, JavaScript, CSV, and JSON files are available in the project directory.
4. Start the backend server using:

   `node server.js`

5. Wait until the server displays its running message.
6. Open the browser and visit:

   `http://localhost:5500`

7. Navigate through the website and test the available services and booking functionality.

## 6. Input Data

The project uses the following sample data files:

### practice-data.csv

Contains the service catalogue with the following fields:

- service_id
- name
- duration_min
- price
- available_slot

### mock-input.json

Contains sample JSON input records used for demonstration and testing.

The supplied sample data is used for local development and does not contain real customer records.

## 7. Mock API Integration

A simulated backend API was developed using Node.js and the built-in HTTP module.

The frontend communicates with the backend using the JavaScript Fetch API.

### API Endpoints

| HTTP Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/services | Retrieves service records from the CSV file |
| POST | /api/bookings | Receives and processes booking requests |

### GET /api/services

- Reads service records from practice-data.csv.
- Converts CSV records into structured JSON data.
- Returns service information to the frontend.
- Displays the service catalogue using the retrieved API data.

### POST /api/bookings

- Receives booking information in JSON format.
- Checks required booking fields.
- Validates email and phone number formats.
- Verifies whether the selected service exists.
- Processes valid booking requests.
- Generates a booking ID.
- Returns a success or error response.

### Frontend Integration

The frontend uses Fetch API to communicate with the backend.

Loading indicators are displayed while data is being retrieved or booking requests are being submitted.

Success and error messages provide feedback to the user.

## 8. Booking Workflow

1. The user opens the service listing page.
2. Service information is retrieved through the mock API.
3. The user selects a service.
4. The user enters the required booking details.
5. The frontend validates the booking form.
6. The booking details are sent to the backend using a POST request.
7. The backend performs additional validation.
8. A successful response is returned for valid booking requests.
9. The booking confirmation is displayed.
10. The booking information is stored in browser localStorage for demonstration and displayed in the booking management section.

## 9. Validation Test Cases

The booking functionality was tested using the following scenarios.

| Test ID | Test Scenario | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| T01 | Valid booking submission | Booking should be submitted successfully and confirmation should be displayed. | Booking submission was successful and a booking confirmation was returned. | Passed |
| T02 | Empty form submission | Required fields should display individual validation errors and prevent submission. | Validation errors appeared for the required fields. | Passed |
| T03 | Invalid phone and email inputs | Invalid phone and email inputs should display validation errors and prevent submission. | Separate validation errors were displayed for invalid phone and email inputs. | Passed |

### Validation Evidence

Screenshots captured during the validation process are stored in the Screenshots folder.

- T01 – Successful booking submission.
- T02 – Empty form validation errors.
- T03 – Invalid phone and email validation errors.

## 10. Assumptions

- The project is developed for educational and demonstration purposes.
- The service catalogue contains sample data.
- The backend runs locally using Node.js.
- The API endpoints simulate service retrieval and booking operations.
- No external payment processing service is integrated.
- Booking information is not stored in a permanent database.

## 11. Limitations

- The backend uses in-memory storage for booking records.
- In-memory booking records are lost when the server restarts.
- Browser localStorage is used for displaying saved booking information.
- User authentication is a frontend demonstration and is not production-grade secure authentication.
- No real payment gateway is integrated.
- No production database or cloud backend is configured.
- The API is intended for local testing and demonstration only.

## 12. Accessibility and Responsive Design

The website includes:

- Semantic HTML structure.
- Descriptive navigation links.
- Form labels and input fields.
- Keyboard focus indicators.
- Responsive layouts for desktop, tablet, and mobile screens.
- Readable text and consistent color combinations.

## 13. Conclusion

The SWYNEX Service Booking Website demonstrates the integration of a responsive frontend with a simulated backend API.

The project includes CSV-based service data retrieval, JSON input handling, booking submission through API requests, frontend and backend validation, and booking confirmation.

The mock API integration and validation tests demonstrate the basic workflow of a service booking application in a local development environment.

## 14. Author and Submission

**Project Name:** SWYNEX – Service Booking Website

**Project Type:** Responsive Web Development with Mock API Integration

**Repository:** https://github.com/tamilselvirenganathan0-eng/SWYNEX-Service-Booking-Website/tree/main

**Submission Includes:**

- Website source files
- Node.js backend server
- CSV and JSON sample input files
- Mock API integration
- README documentation
- Validation test evidence screenshots