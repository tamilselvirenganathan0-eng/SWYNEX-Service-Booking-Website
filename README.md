# SWYNEX – Service Booking Website

## 1. Project Overview

SWYNEX is a responsive service booking website developed to help users explore available services, view service details, and make service bookings conveniently.

The website provides service listings, booking forms, user login and signup pages, contact information, and a booking management section.

## 2. Project Objectives

- Create responsive service pages using HTML and CSS.
- Display service information from CSV data.
- Load sample input data from a JSON file.
- Provide a service booking form.
- Implement basic form validation.
- Allow users to view and manage their bookings.
- Provide an accessible and user-friendly interface.

## 3. Technologies and Tools Used

| Tool / Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Functionality and validation |
| CSV | Service catalogue data |
| JSON | Mock input data |
| Visual Studio Code | Code editing |
| Python 3 | Local development server |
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
- logo.png.png
- data/
  - practice-data.csv
  - mock-input.json
- README.md

*Note: The folder structure above describes the intended organization. Update filenames or locations if your actual project differs.*

## 5. Setup and Execution Instructions

1. Install Visual Studio Code.
2. Install Python if it is not already installed.
3. Open the SWYNEX project folder in Visual Studio Code.
4. Ensure the HTML, CSS, JavaScript, CSV, JSON, and image files are present.
5. Open the VS Code terminal.
6. Navigate to the project root directory.
7. Start the local server using:

   `python -m http.server 5500`

8. Open the browser and visit:

   `http://localhost:5500`

9. Open the Home page and navigate through the available website pages.

## 6. Input Data

The project uses sample data files:

- practice-data.csv – Contains sample service catalogue information.
- mock-input.json – Contains sample JSON input data.

The sample records are intended for demonstration and testing purposes.

No real customer or student records should be included in the submitted sample data.

## 7. Assumptions

- The project is developed for demonstration and educational purposes.
- Sample service information is synthetic.
- Users have access to a modern web browser.
- The project is executed using a local development server.
- Booking information is managed locally for demonstration purposes.
- No external payment processing service is assumed.

## 8. Validation Test Cases

The following test cases are designed to verify the website functionality.

| Test ID | Test Scenario | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| T1 | Submit booking form with empty required fields | Validation should prevent submission | To be recorded after testing | Pending |
| T2 | Open Services page and load CSV data | Service details should display correctly | To be recorded after testing | Pending |
| T3 | Submit a valid booking | Booking confirmation should appear and booking should be saved | To be recorded after testing | Pending |

### Evidence

Add screenshots of the actual test results below:

- T1 – `evidence/T1-empty-booking.png`
- T2 – `evidence/T2-service-data.png`
- T3 – `evidence/T3-successful-booking.png`

The screenshots must be captured after executing the tests. Update the observed results and status based on actual evidence.

## 9. Limitations

- The project currently uses local browser storage for demonstration data.
- User authentication is a frontend demonstration and is not production-grade secure authentication.
- No real payment gateway is integrated.
- No production backend or cloud database is configured.
- The website requires a local server to load local data files correctly.
- Sample service information is used instead of live business data.

## 10. Accessibility and Responsive Design

The website includes:

- Semantic HTML structure.
- Descriptive navigation links.
- Form labels and input fields.
- Keyboard focus indicators.
- Responsive layouts for desktop, tablet, and mobile screens.
- Readable text and consistent color combinations.

## 11. Conclusion

The SWYNEX Service Booking Website demonstrates the development of responsive service pages using supplied sample data.

The project includes service data loading, booking functionality, basic user interface interactions, and validation testing.

The implementation is intended as an educational demonstration of frontend web development concepts.

## 12. Author and Submission

Project Name: SWYNEX – Service Booking Website

Project Type: Responsive Web Development

Repository: [Add your GitHub repository URL]

Submission includes:
- Website source files
- CSV and JSON sample input files
- README documentation
- Validation test screenshots

