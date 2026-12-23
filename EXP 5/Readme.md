# Experiment 5: Form Validation and Error Handling in React

## Aim

To create an accessible React support form with field-level validation,
submission feedback, and a React error boundary for unexpected rendering
errors.

## Features

- Validate name length, email format, required support topic, and message length.
- Show field-level messages on blur and on submit, with accessible error
  descriptions and focus on the first invalid field.
- Display a form-level alert for invalid submissions and a confirmation state
  for valid submissions.
- Clear the form and reset validation state.
- Catch unexpected component rendering errors with a recoverable error boundary.
- Responsive layout for desktop and mobile browsers.

This is a frontend validation demonstration. It keeps entries in React state
and does not send or persist form data.

## Requirements

- Node.js 20.19 or later and npm
- React 18 and Vite 8 (installed from `package.json`)
- A modern web browser

## Run

From the EXP 5 folder:

```powershell
npm install
npm run dev
```

To verify a production build:

```powershell
npm run build
```

## Project structure

```text
EXP 5/
|-- src/
|   |-- components/
|   |   |-- ErrorBoundary.jsx
|   |   `-- RequestForm.jsx
|   |-- App.css
|   |-- App.jsx
|   `-- main.jsx
|-- index.html
|-- package.json
`-- vite.config.js
```

## Output screenshots

![Inline validation errors](Output/validation-output.png)

![Validated form submission](Output/success-output.png)

## Practical record

The final record follows the existing EXP 1 Word format and includes the
complete React source:
[Form Validation - Final.docx](<Form Validation - Final.docx>).

## Result

The React form validates user input, presents accessible errors and submission
feedback, resets cleanly, and has an error boundary for unexpected render
failures.