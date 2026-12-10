# InvoiceFlow

InvoiceFlow is a responsive invoice generator for freelancers and small businesses. Build an invoice, preview it as you edit, then print it or save it as a PDF from your browser.

## Features

- Business and client contact details
- Editable invoice number, issue date, due date, and currency
- Add, edit, and remove invoice line items
- Automatic line amounts, subtotal, percentage discount, optional tax, and total due
- Payment instructions and additional notes
- Live A4-inspired invoice preview
- Browser print and Save as PDF support
- Automatic local saving and a confirmed reset action
- Responsive editor and invoice layouts with accessible form labels and native validation

InvoiceFlow formats values in NGN, USD, GBP, or EUR. Currency selection does not convert amounts or use exchange rates. Discount is calculated against the subtotal; tax is calculated after discount.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Your invoice is stored in this browser's localStorage and is not sent to a server.

## Build and lint

```sh
npm run build
npm run lint
```

## Deploy to GitHub Pages

The GitHub Actions workflow builds the app and deploys it to GitHub Pages when changes are pushed to `main`. You can also start a deployment from the **Actions** tab by running **Deploy to GitHub Pages**.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The published site will be available at:

<https://sandra-ighoyivwi.github.io/InvoiceFlow/>

## Print or save as PDF

Choose **Print / Save PDF**. In the browser's print dialog, select a printer or choose **Save as PDF**. The print stylesheet includes only the invoice document.

## Technologies

- React
- Vite
- JavaScript
- Plain CSS
- Browser localStorage and print dialog
