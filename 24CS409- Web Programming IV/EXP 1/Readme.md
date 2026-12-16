
# Experiment 1: Introduction to MERN Stack – Development of UniKart Login and Landing Page

## Aim
To develop a responsive UniKart login and landing page using React and Vite, demonstrating a frontend-only login flow and two ordering experiences for the campus and general community.

## Algorithm
1. Start the Vite development server and render the React application.
2. Display the UniKart login form with email/username and password fields.
3. Validate that the identifier and password have acceptable formats and show field-level messages when they do not.
4. Compare the submitted details with the built-in demo credentials.
5. On successful demo login, save a temporary session in the browser and navigate to the protected landing/dashboard page.
6. Display Normal Ordering Mode for the general public and Campus Ordering Mode for college students.
7. Let the user select a mode or sign out; signing out clears the temporary session and returns to login.

## Software Requirements
- Windows, macOS, or Linux computer
- Node.js 18 or later and npm
- React 18, Vite, React Router, and lucide-react (installed from `package.json`)
- A modern web browser
- No MongoDB, Express server, or backend API is required for this experiment

## Program / Implementation Details
- `src/App.jsx` defines the React Router routes, frontend session state, and protected dashboard route.
- `src/main.jsx` mounts the React application.
- `src/pages/LoginPage.jsx` implements the login form, validation, password visibility toggle, and demo credential check.
- `src/pages/DashboardPage.jsx` presents the UniKart landing page, navigation, two ordering options, and sign-out action.
- `src/components/BrandLogo.jsx` and `src/components/ProtectedRoute.jsx` provide reusable UI components.
- `src/App.css` contains the responsive violet/lavender login and dashboard styles.
- `public/shopping-illustration.svg` is the included shopping illustration.
- Authentication is for demonstration only. The demo credentials and check are in frontend code and are not production-secure. No backend or database is contacted.

## Steps to Execute
Open a terminal in the `24CS409- Web Programming IV/EXP 1` folder and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To create and verify a production build, run:

```bash
npm run build
```

## Demo Login Credentials
- Email: `demo@unikart.edu`
- Username: `unikart_demo`
- Password: `Demo@1234`

## Output Screenshots
- **Login Page:** [login-output.png](Output/login-output.png) — UniKart split-screen login page with validation, show/hide password toggle, and demo credentials.
- **Dashboard Page:** [dashboard-output.png](Output/dashboard-output.png) — Protected landing page displaying Normal Ordering Mode and Campus Ordering Mode.

![UniKart Login Page](Output/login-output.png)

![UniKart Dashboard Page](Output/dashboard-output.png)

## Practical Record

The final record uses the existing EXP 1 Word document as its formatting
reference and includes the complete source for each application file:
[Introduction to MERN Stack - Final.docx](<Introduction to MERN Stack - Final.docx>).

## Result
The UniKart login and responsive landing page have been implemented with client-side demo authentication, validation, show/hide password, protected navigation, ordering mode choices, and logout.

## Date of Submission
15/12/2026