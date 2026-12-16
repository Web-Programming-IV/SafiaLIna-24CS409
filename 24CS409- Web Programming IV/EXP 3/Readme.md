# Experiment 3: Building the UniKart Frontend with React

## Aim

To build a responsive React storefront that presents products, supports category
and name filtering, and manages a shopping cart in Normal and Campus modes.

## Features

- Product catalog with eight local sample products and product illustrations.
- Category filters, case-insensitive name search, and an empty-results state.
- Add products to the cart, update quantities, remove items, and clear the cart.
- Campus mode applies and displays a 10% student discount.
- Responsive product and cart layout for desktop and mobile screens.

Product data and cart state are held in the React frontend; this experiment does
not require a backend or database.

## Requirements

- Node.js 18 or later and npm
- React 18, Vite, and lucide-react (installed from `package.json`)
- A modern web browser

## Run

From the EXP 3 folder:

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Project structure

```text
EXP 3/
|-- public/
|   |-- images/
|   `-- shopping-illustration.svg
|-- src/
|   |-- components/
|   |-- data/products.js
|   |-- App.css
|   |-- App.jsx
|   `-- main.jsx
|-- index.html
|-- package.json
`-- vite.config.js
```

## Output screenshots

![UniKart storefront](Output/main-page.png)

![Campus cart with student pricing](Output/cart-output.png)

Additional category-filter and product-search screenshots are in the
[Output folder](Output/).

## Practical record

The final record follows the existing EXP 1 Word format and includes the
complete source for each React file:
[Building the Frontend with React - Final.docx](<Building the Frontend with React - Final.docx>).

## Result

The UniKart React storefront was built and verified for product filtering,
search, cart quantity controls, campus pricing, and responsive layout.