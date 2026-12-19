\# Evidence Pack



\## Stage 1: Understand

Model: <fill in from Codex app>

Effort: <low / medium / high>

Why: read-only exploration of an undocumented codebase



\### Prompt used

Read-only task. Explore the project and explain what it does, folder structure, tech stack, JSON database shape, and anything suspicious.



\### Codex output

\## Short summary



ShopLedger is a small single-shop billing and inventory app for a Pune kirana/wholesale store. It provides a browser POS, order history and cancellation, customer Khata credit and settlements, stock tracking, a dashboard, and printable GST invoices with a reconciliation report.



It uses Express and a local JSON file as its database. The main concern is that some displayed or recorded figures can diverge: invoice calculations do not follow the POS tax and discount calculations, and there are bugs in stock release and settlement handling. Treat its GST invoices and ledgers as unverified until those paths are reviewed.



\## Features



\- \*\*POS:\*\* Browse and search products, select quantities, preview totals and coupons, choose a customer and payment mode, and create an order.

\- \*\*Khata:\*\* Track customer opening balances, billed amounts, settlements, credit limits, and calculated balances. Record payments by cash, UPI, or other entered modes.

\- \*\*GST invoicing:\*\* Store HSN on order lines, calculate POS tax using configured HSN slabs, render a printable HTML invoice, and compare invoice totals against stored order totals.

\- \*\*Operations:\*\* Filter order history, cancel orders, view inventory alerts and dashboard totals, and export the JSON database through an admin endpoint.



\## Files and folders



\- `server.js` — Express setup, static file hosting, API route registration, and printable invoice endpoint.

\- `config.js` — Port, shop identity, GSTIN, HSN tax slabs, inventory settings, coupons, and a hardcoded admin key.

\- `package.json` — Dependencies and the `npm start` script.

\- `data/db.json` — Seed data and the app’s persistent database.

\- `routes/`

&#x20; - `products.js` — Product and active coupon reads.

&#x20; - `orders.js` — Order listing, creation, retrieval, and cancellation.

&#x20; - `customers.js` — Customer/settlement reads and settlement creation.

&#x20; - `reports.js` — Dashboard, GST reconciliation, pricing preview, and admin export.

\- `lib/`

&#x20; - `store.js` — Reads and writes `db.json`; initializes missing collections and appends audit events.

&#x20; - `orders.js` — Creates, retrieves, cancels, and filters orders.

&#x20; - `inventory.js` — Stock availability, deduction, release, and inventory summaries.

&#x20; - `ledger.js` — Khata balances, credit checks, reversals, and settlements.

&#x20; - `pricing.js` — Subtotal, coupon discount, and per-line POS tax calculations.

&#x20; - `tax.js` — Resolves GST rates from HSN and splits tax into CGST/SGST.

&#x20; - `coupons.js` — Coupon normalization, validation, and discount calculation.

&#x20; - `invoice.js` — Invoice figures and printable HTML rendering.

&#x20; - `reports.js` — Dashboard metrics and POS-versus-invoice reconciliation.

&#x20; - `dates.js` — Indian date formatting, normalization, and fiscal-year helper.

\- `public/`

&#x20; - `index.html` — Single-page UI and its POS, orders, Khata, and audit views.

&#x20; - `js/app.js` — Browser-side API calls, rendering, and event handlers.

&#x20; - `css/style.css` — App styling and responsive layout.

\- `.gitignore` — Excludes `node\_modules`, `.env`, and log files.



\## Tech stack and how to run



The app uses \*\*Node.js\*\*, \*\*Express 4\*\*, and \*\*body-parser\*\* on the server, with plain HTML, CSS, and browser JavaScript on the client. Its “database” is a JSON file read and rewritten synchronously; there is no database server or frontend framework.



From the project directory:



```bash

npm install

npm start

```



Then open `http://localhost:3000` (or the port set by `PORT`). The `test` script is only a placeholder that exits with an error; no test suite is configured.



\## JSON database shape



Top-level keys are `nextOrderId`, `nextSettlementId`, `products`, `customers`, `orders`, `settlements`, and `auditLog`.



\- \*\*`products`\*\* — `id`, `sku`, `name`, `category`, `unit`, `hsn`, `price`, `stock`, `reserved`, `reorderLevel`.

\- \*\*`customers`\*\* — `id`, `name`, `phone`, `type`, `gstin`, `creditLimit`, `openingBalance`, `totalBilled`, `totalSettled`, `balance`.

\- \*\*`orders`\*\* — `id`, `date`, `customer`, `customerId`, `paymentMode`, `status`, `items`, `coupon`, `subtotal`, `discount`, `tax`, `total`. Each `items` entry snapshots `id` (product ID), `sku`, `name`, `hsn`, `price`, and `qty`.

\- \*\*`settlements`\*\* — `id`, `customerId`, `customerName`, `date`, `amount`, `mode`, `note`.

\- \*\*`auditLog`\*\* — `ts`, `action`, `details`.



Links are by numeric IDs: `orders.customerId` and `settlements.customerId` refer to `customers.id`; each order item’s `id` refers to `products.id`. Names and prices are also copied into orders, so old orders retain a product snapshot. Khata balances are effectively calculated as `openingBalance + totalBilled - totalSettled`; the stored `balance` is also updated in some paths.



\## Suspicious or risky logic



\- \*\*Invoice tax does not use the configured HSN slabs.\*\* POS pricing resolves rates from HSN, but invoice generation uses an order-line `gstRate` if present and otherwise falls back to 18%. New order lines do not include `gstRate`, so invoice GST can be wrong for the configured 5% and 12% products.

\- \*\*Invoice coupon math differs from POS math.\*\* POS applies coupon caps and minimums, apportions the discount before tax, and taxes the discounted taxable value. Invoice generation recomputes the coupon without those rules and discounts the tax-inclusive subtotal, so totals can disagree. The reconciliation report exposes these differences but does not fix them.

\- \*\*Cancelling an order likely fails to restore stock.\*\* Orders store product references as `id`, but `inventory.release()` searches for `productId`. It therefore cannot find the affected products. Also, stock is deducted when an order is created, including pending orders.

\- \*\*Khata settlement can corrupt totals.\*\* The browser sends the amount as a string, and `recordSettlement()` adds it directly to `totalSettled`. If that field is a number, JavaScript can concatenate the string instead of adding numerically; the stored settlement amount is converted later, but the ledger update is not.

\- \*\*Stock checks reject selling the last available unit.\*\* `inventory.check()` rejects when requested quantity is greater than \*\*or equal to\*\* sellable stock, so a sale that would leave zero units is blocked.

\- \*\*Duplicate product lines can bypass the stock check.\*\* The order endpoint checks each submitted line against the same current stock independently, then deducts all lines. A crafted request with repeated product IDs can pass checks individually and overdraw inventory.

\- \*\*Date filtering and ordering use strings in `DD/MM/YYYY` format.\*\* Lexicographic comparisons do not reliably match chronological order across months and years.

\- \*\*Stored XSS risk in the UI.\*\* The browser builds several tables and messages with `innerHTML` using database values such as customer names and product names. A crafted value could execute as HTML/script when rendered. The invoice renderer escapes many text fields, but that protection is not consistently applied in the UI.

\- \*\*No authentication on operational API routes.\*\* Order creation/cancellation and settlement endpoints have no visible authorization checks. The export endpoint uses a hardcoded key in `config.js`; the comment mentions a reset endpoint, but no reset route is present.

\- \*\*JSON persistence has no concurrency protection.\*\* Requests read the whole file and later overwrite it. Concurrent writes can lose updates, and a failed write could leave the data file incomplete.

\- \*\*Hardcoded business data:\*\* Shop address, phone, GSTIN/state, tax slabs, coupon rules, credit fallback, and the admin key live in source code. The configured GSTIN looks placeholder-like; this is an observation, not a verification of registration validity.



\## Questions for the original developers



1\. Is the invoice intended to be the legally relied-upon tax document? If so, why does it recalculate GST and coupons differently from POS totals?

2\. Should a pending order reserve stock, and should cancellation restore that stock?

3\. Was `productId` intended in order items, or should `inventory.release()` use the existing `id` field?

4\. Should settlement amounts be parsed and validated as numbers, and should overpayments be allowed?

5\. Are order dates meant to be stored in a sortable format, or should filters parse dates chronologically?

6\. What is the intended deployment model and access control? Is this meant to be restricted to a trusted local network?

7\. Are the shop identity, GSTIN, tax slabs, coupon settings, and admin key sample values or production settings?

8\. Is the JSON file only for a single-user demo? If multiple users can write concurrently, what should prevent lost updates?


## Stage 2: Root cause and decision
Model: <from Codex app>   Effort: <as shown>
Root cause: invoice.js defaults every line to 18% GST (orders have no gstRate) and
computes percentage coupons on subtotal+GST without the min-order and max-discount
rules in coupons.js, so it diverges from pricing.computeTotals().
Decision: Option B. Invoices render the totals stored on the order, since the stored
order is the record of what was billed and must not change if rules change later.
Fallback: pricing.computeTotals() if stored totals are missing. No hardcoded 18%.
Safeguard: a test asserts stored totals equal pricing.computeTotals() for all seed orders.
