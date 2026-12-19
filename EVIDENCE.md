\\# Evidence Pack







\\## Stage 1: Understand



Model: <fill in from Codex app>



Effort: <low / medium / high>



Why: read-only exploration of an undocumented codebase







\\### Prompt used



Read-only task. Explore the project and explain what it does, folder structure, tech stack, JSON database shape, and anything suspicious.







\\### Codex output



\\## Short summary







ShopLedger is a small single-shop billing and inventory app for a Pune kirana/wholesale store. It provides a browser POS, order history and cancellation, customer Khata credit and settlements, stock tracking, a dashboard, and printable GST invoices with a reconciliation report.







It uses Express and a local JSON file as its database. The main concern is that some displayed or recorded figures can diverge: invoice calculations do not follow the POS tax and discount calculations, and there are bugs in stock release and settlement handling. Treat its GST invoices and ledgers as unverified until those paths are reviewed.







\\## Features







\\- \\\*\\\*POS:\\\*\\\* Browse and search products, select quantities, preview totals and coupons, choose a customer and payment mode, and create an order.



\\- \\\*\\\*Khata:\\\*\\\* Track customer opening balances, billed amounts, settlements, credit limits, and calculated balances. Record payments by cash, UPI, or other entered modes.



\\- \\\*\\\*GST invoicing:\\\*\\\* Store HSN on order lines, calculate POS tax using configured HSN slabs, render a printable HTML invoice, and compare invoice totals against stored order totals.



\\- \\\*\\\*Operations:\\\*\\\* Filter order history, cancel orders, view inventory alerts and dashboard totals, and export the JSON database through an admin endpoint.







\\## Files and folders







\\- `server.js` â€” Express setup, static file hosting, API route registration, and printable invoice endpoint.



\\- `config.js` â€” Port, shop identity, GSTIN, HSN tax slabs, inventory settings, coupons, and a hardcoded admin key.



\\- `package.json` â€” Dependencies and the `npm start` script.



\\- `data/db.json` â€” Seed data and the appâ€™s persistent database.



\\- `routes/`



\&#x20; - `products.js` â€” Product and active coupon reads.



\&#x20; - `orders.js` â€” Order listing, creation, retrieval, and cancellation.



\&#x20; - `customers.js` â€” Customer/settlement reads and settlement creation.



\&#x20; - `reports.js` â€” Dashboard, GST reconciliation, pricing preview, and admin export.



\\- `lib/`



\&#x20; - `store.js` â€” Reads and writes `db.json`; initializes missing collections and appends audit events.



\&#x20; - `orders.js` â€” Creates, retrieves, cancels, and filters orders.



\&#x20; - `inventory.js` â€” Stock availability, deduction, release, and inventory summaries.



\&#x20; - `ledger.js` â€” Khata balances, credit checks, reversals, and settlements.



\&#x20; - `pricing.js` â€” Subtotal, coupon discount, and per-line POS tax calculations.



\&#x20; - `tax.js` â€” Resolves GST rates from HSN and splits tax into CGST/SGST.



\&#x20; - `coupons.js` â€” Coupon normalization, validation, and discount calculation.



\&#x20; - `invoice.js` â€” Invoice figures and printable HTML rendering.



\&#x20; - `reports.js` â€” Dashboard metrics and POS-versus-invoice reconciliation.



\&#x20; - `dates.js` â€” Indian date formatting, normalization, and fiscal-year helper.



\\- `public/`



\&#x20; - `index.html` â€” Single-page UI and its POS, orders, Khata, and audit views.



\&#x20; - `js/app.js` â€” Browser-side API calls, rendering, and event handlers.



\&#x20; - `css/style.css` â€” App styling and responsive layout.



\\- `.gitignore` â€” Excludes `node\\\_modules`, `.env`, and log files.







\\## Tech stack and how to run







The app uses \\\*\\\*Node.js\\\*\\\*, \\\*\\\*Express 4\\\*\\\*, and \\\*\\\*body-parser\\\*\\\* on the server, with plain HTML, CSS, and browser JavaScript on the client. Its â€œdatabaseâ€ is a JSON file read and rewritten synchronously; there is no database server or frontend framework.







From the project directory:







```bash



npm install



npm start



```







Then open `http://localhost:3000` (or the port set by `PORT`). The `test` script is only a placeholder that exits with an error; no test suite is configured.







\\## JSON database shape







Top-level keys are `nextOrderId`, `nextSettlementId`, `products`, `customers`, `orders`, `settlements`, and `auditLog`.







\\- \\\*\\\*`products`\\\*\\\* â€” `id`, `sku`, `name`, `category`, `unit`, `hsn`, `price`, `stock`, `reserved`, `reorderLevel`.



\\- \\\*\\\*`customers`\\\*\\\* â€” `id`, `name`, `phone`, `type`, `gstin`, `creditLimit`, `openingBalance`, `totalBilled`, `totalSettled`, `balance`.



\\- \\\*\\\*`orders`\\\*\\\* â€” `id`, `date`, `customer`, `customerId`, `paymentMode`, `status`, `items`, `coupon`, `subtotal`, `discount`, `tax`, `total`. Each `items` entry snapshots `id` (product ID), `sku`, `name`, `hsn`, `price`, and `qty`.



\\- \\\*\\\*`settlements`\\\*\\\* â€” `id`, `customerId`, `customerName`, `date`, `amount`, `mode`, `note`.



\\- \\\*\\\*`auditLog`\\\*\\\* â€” `ts`, `action`, `details`.







Links are by numeric IDs: `orders.customerId` and `settlements.customerId` refer to `customers.id`; each order itemâ€™s `id` refers to `products.id`. Names and prices are also copied into orders, so old orders retain a product snapshot. Khata balances are effectively calculated as `openingBalance + totalBilled - totalSettled`; the stored `balance` is also updated in some paths.







\\## Suspicious or risky logic







\\- \\\*\\\*Invoice tax does not use the configured HSN slabs.\\\*\\\* POS pricing resolves rates from HSN, but invoice generation uses an order-line `gstRate` if present and otherwise falls back to 18%. New order lines do not include `gstRate`, so invoice GST can be wrong for the configured 5% and 12% products.



\\- \\\*\\\*Invoice coupon math differs from POS math.\\\*\\\* POS applies coupon caps and minimums, apportions the discount before tax, and taxes the discounted taxable value. Invoice generation recomputes the coupon without those rules and discounts the tax-inclusive subtotal, so totals can disagree. The reconciliation report exposes these differences but does not fix them.



\\- \\\*\\\*Cancelling an order likely fails to restore stock.\\\*\\\* Orders store product references as `id`, but `inventory.release()` searches for `productId`. It therefore cannot find the affected products. Also, stock is deducted when an order is created, including pending orders.



\\- \\\*\\\*Khata settlement can corrupt totals.\\\*\\\* The browser sends the amount as a string, and `recordSettlement()` adds it directly to `totalSettled`. If that field is a number, JavaScript can concatenate the string instead of adding numerically; the stored settlement amount is converted later, but the ledger update is not.



\\- \\\*\\\*Stock checks reject selling the last available unit.\\\*\\\* `inventory.check()` rejects when requested quantity is greater than \\\*\\\*or equal to\\\*\\\* sellable stock, so a sale that would leave zero units is blocked.



\\- \\\*\\\*Duplicate product lines can bypass the stock check.\\\*\\\* The order endpoint checks each submitted line against the same current stock independently, then deducts all lines. A crafted request with repeated product IDs can pass checks individually and overdraw inventory.



\\- \\\*\\\*Date filtering and ordering use strings in `DD/MM/YYYY` format.\\\*\\\* Lexicographic comparisons do not reliably match chronological order across months and years.



\\- \\\*\\\*Stored XSS risk in the UI.\\\*\\\* The browser builds several tables and messages with `innerHTML` using database values such as customer names and product names. A crafted value could execute as HTML/script when rendered. The invoice renderer escapes many text fields, but that protection is not consistently applied in the UI.



\\- \\\*\\\*No authentication on operational API routes.\\\*\\\* Order creation/cancellation and settlement endpoints have no visible authorization checks. The export endpoint uses a hardcoded key in `config.js`; the comment mentions a reset endpoint, but no reset route is present.



\\- \\\*\\\*JSON persistence has no concurrency protection.\\\*\\\* Requests read the whole file and later overwrite it. Concurrent writes can lose updates, and a failed write could leave the data file incomplete.



\\- \\\*\\\*Hardcoded business data:\\\*\\\* Shop address, phone, GSTIN/state, tax slabs, coupon rules, credit fallback, and the admin key live in source code. The configured GSTIN looks placeholder-like; this is an observation, not a verification of registration validity.







\\## Questions for the original developers







1\\. Is the invoice intended to be the legally relied-upon tax document? If so, why does it recalculate GST and coupons differently from POS totals?



2\\. Should a pending order reserve stock, and should cancellation restore that stock?



3\\. Was `productId` intended in order items, or should `inventory.release()` use the existing `id` field?



4\\. Should settlement amounts be parsed and validated as numbers, and should overpayments be allowed?



5\\. Are order dates meant to be stored in a sortable format, or should filters parse dates chronologically?



6\\. What is the intended deployment model and access control? Is this meant to be restricted to a trusted local network?



7\\. Are the shop identity, GSTIN, tax slabs, coupon settings, and admin key sample values or production settings?



8\\. Is the JSON file only for a single-user demo? If multiple users can write concurrently, what should prevent lost updates?





\## Stage 2: Root cause and decision

Model: <from Codex app>   Effort: <as shown>

Root cause: invoice.js defaults every line to 18% GST (orders have no gstRate) and

computes percentage coupons on subtotal+GST without the min-order and max-discount

rules in coupons.js, so it diverges from pricing.computeTotals().

Decision: Option B. Invoices render the totals stored on the order, since the stored

order is the record of what was billed and must not change if rules change later.

Fallback: pricing.computeTotals() if stored totals are missing. No hardcoded 18%.

Safeguard: a test asserts stored totals equal pricing.computeTotals() for all seed orders.







\##TICKET 2 UNDERSTANDING 



\## 1. What the app does



\- \*\*I am sure:\*\* ShopLedger is a browser app for a shop to build orders, track stock, and record customer credit (â€œKhataâ€).

\- \*\*I am sure:\*\* It calculates discounts and GST-style totals, provides order and sales reports, and renders printable HTML invoices.

\- \*\*I am sure:\*\* It stores its working data in `data/db.json`, which the server reads and writes directly.



\## 2. Module map



\- \*\*I am sure â€” `server.js`:\*\* Creates the Express app, serves `public/`, mounts the API routers, and handles the printable invoice page.

\- \*\*I am sure â€” `config.js`:\*\* Holds the port, shop details, tax slabs, coupon definitions, and inventory defaults.

\- \*\*I am sure â€” `routes/`:\*\* Defines product, order, customer/settlement, and reporting API endpoints.

\- \*\*I am sure â€” `lib/`:\*\* Contains the store, order, ledger, inventory, pricing, tax, coupon, invoice, date, and report logic.

\- \*\*I am sure â€” `public/`:\*\* Contains the browser UI in `index.html`, `js/app.js`, and `css/style.css`.

\- \*\*I am sure â€” `data/db.json`:\*\* Holds product and customer records, orders, settlements, audit entries, and ID counters.



\## 3. What happens when an order is placed



1\. \*\*I am sure:\*\* In `public/js/app.js`, the place button handler gathers the cart and customer/payment details, then posts them to `/api/orders`.

2\. \*\*I am sure:\*\* `routes/orders.js` handles `router.post('/orders')`. It rejects an empty cart, looks up each product with `inventory.find`, and builds order lines from the stored product details. It parses quantities, but invalid or less-than-one quantities become `1`.

3\. \*\*I am sure:\*\* The route calls `inventory.check` to check stock, then `pricing.subtotal`, `coupons.normalizeCode`, `coupons.validate`, and `pricing.computeTotals` to calculate the order figures.

4\. \*\*I am sure:\*\* For `paymentMode === 'khata'`, it requires a customer ID and calls `ledger.chargeOrderToKhata`, which checks the credit limit and updates that customerâ€™s billed total and balance.

5\. \*\*I am sure:\*\* The route calls `inventory.reserve` to deduct quantities, then `orders.add` to create the order record. `orders.add` assigns an ID and, unless a date was supplied, gets the date from `dates.today()`.

6\. \*\*I am sure:\*\* The route adds an `ORDER\_CREATED` entry with `store.appendAudit`, saves the updated database with `store.write`, and returns the order with HTTP 201. `store.write` serializes the whole database to `data/db.json`.



\## Dates, sorting, and filtering



\- \*\*I am sure:\*\* `dates.today()` produces a zero-padded `DD/MM/YYYY` string using the serverâ€™s local date. `orders.add` uses it for new orders, and `ledger.recordSettlement` uses it for settlements.

\- \*\*I am sure:\*\* `dates.normalizeDateKey()` converts an input like `YYYY-MM-DD` to `DD/MM/YYYY`, but otherwise leaves the string as-is.

\- \*\*I am sure:\*\* `orders.list()` compares those normalized strings directly for its `from` and `to` filters, and sorts them directly as strings for â€œnewest first.â€

\- \*\*I am sure:\*\* Since `DD/MM/YYYY` is not in year-month-day order, those comparisons can misorder dates across months and years and can include or exclude the wrong orders in date-range filters. For example, a string comparison can place `05/01/2022` before `28/12/2021`, though January 2022 is later.

\- \*\*I suspect:\*\* The intended fix is to parse dates into a sortable year-month-day representation before filtering and sorting, while retaining `DD/MM/YYYY` for display/storage.



\## Settlement flow and customer updates



\- \*\*I am sure:\*\* `routes/customers.js` handles `POST /customers/:id/settle`, reads the database, and passes the requestâ€™s `amount`, `mode`, and `note` to `ledger.recordSettlement`.

\- \*\*I am sure:\*\* `recordSettlement` finds the customer, updates `totalSettled` and `balance`, creates a settlement with a new ID and todayâ€™s date, and adds it to `db.settlements`.

\- \*\*I am sure:\*\* The route then appends a `KHATA\_SETTLEMENT` audit entry, saves the database, and returns the result.

\- \*\*I am sure:\*\* The browser sends the settlement amount as a string (`public/js/app.js`, settlement button handler), and `recordSettlement` adds that value directly to `c.totalSettled` before converting it to a number for the settlement record.

\- \*\*I am sure:\*\* A string amount can therefore concatenate with the existing numeric total, producing an incorrect customer balance; this path should validate and convert the amount before updating ledger totals.



\## 4. Risks and outdated or incomplete areas



\- \*\*I am sure:\*\* The order and settlement dates are stored as `DD/MM/YYYY` strings, and the current string-based date sorting and filtering are unreliable.

\- \*\*I am sure:\*\* Settlement amounts are not converted before being added to `totalSettled`; the browser currently submits a string.

\- \*\*I am sure:\*\* Order validation is limited: quantities that are invalid or below one default to one, and the route does not visibly validate the payment mode against an allowed set.

\- \*\*I am sure:\*\* `store.read()` and `store.write()` synchronously read and rewrite the entire JSON file. There is no visible locking or atomic-write protection, so concurrent requests could overwrite one another.

\- \*\*I am sure:\*\* `config.js` contains a hard-coded admin key, and `routes/reports.js` accepts it as a query parameter for `/admin/export`, which returns the full database. I did not find authentication middleware in `server.js`.

\- \*\*I am sure:\*\* `routes/reports.js` resolves products for pricing preview with its own loop, while order routes use `inventory.find`; that lookup logic is duplicated.

\- \*\*I am sure:\*\* Invoice figures are recalculated through `pricing.computeTotals` in `lib/invoice.js`, while orders store totals at creation. `lib/reports.js` compares these figures for reconciliation.

\- \*\*I am sure:\*\* `config.js` mentions `/api/admin/reset`, but I found no reset route in the routers.

\- \*\*I am sure:\*\* `package.json` declares Express `^4.17.1` and body-parser `^1.19.0`; I did not check current upstream releases. I did not run npm or inspect installed packages.

\- \*\*I suspect:\*\* The appâ€™s simple JSON storage and validation may be acceptable for a small local shop, but concurrency, recovery, and input-integrity issues deserve attention before relying on it for multiple simultaneous users or accounting records.



\## Architecture diagram



\*\*I am sure:\*\* I created the requested single SVG at \[docs/architecture.svg](docs/architecture.svg). It shows the browser UI, server, routers, library modules, config, JSON store, highlighted ticket modules, legend, and a numbered order flow.



\*\*I am sure:\*\* I used file and function searches to check the diagram labels against the repository. I did not run npm, install packages, start the server, or run tests.



\*\*I am sure:\*\* At the end of this task, `git status` also showed changes to `EVIDENCE.md`, `lib/invoice.js`, `package.json`, `package-lock.json`, and `test/`. I did not edit those files.



\## Questions for the team



1\. \*\*I am sure:\*\* What date behavior do you expect for orders and settlements, especially for date-range filters spanning months or years?

2\. \*\*I am sure:\*\* Should settlement amounts be accepted as strings from the UI, or should the API require validated numeric values?

3\. \*\*I suspect:\*\* Is this app intended for one local operator, or should it support multiple simultaneous users and protected admin access?




##TICKET 3 UNDERSTANDING

## 1. What it does

- **I am sure:** ShopLedger is a browser based point of sale app for browsing products, building bills, and viewing orders.
- **I am sure:** It tracks product stock, customer credit in a Khata ledger, and settlements against that credit.
- **I am sure:** It calculates discounts and GST, and can render an HTML invoice for an order.
- **I am sure:** Its records are stored in a local JSON file, rather than a database server.
- **I suspect:** It is intended for a single shop or small team; the code does not appear designed for many simultaneous users.

## 2. Module map

- **I am sure — `server.js`:** Creates the Express app, serves `public/`, mounts the API routers, and serves the printable invoice route.
- **I am sure — `config.js`:** Holds the port, shop details, GST settings, inventory defaults, coupon codes, and a hardcoded admin key.
- **I am sure — `routes/`:** Four routers handle orders, products/coupons, customers/settlements, and reports/pricing preview/export.
- **I am sure — `lib/`:** Ten modules handle inventory, orders, ledger, pricing, tax, coupons, dates, storage, invoices, and reports.
- **I am sure — `public/`:** The browser interface lives in `index.html`, `js/app.js`, and `css/style.css`.
- **I am sure — `data/db.json`:** The current JSON store contains products, customers, orders, settlements, audit entries, and next-ID counters.

## 3. What happens when an order is placed

1. **I am sure:** The UI’s `public/js/app.js` click handler gathers selected items, customer/payment details, status, and coupon, then sends `POST /api/orders`.
2. **I am sure:** The handler in `routes/orders.js` reads the JSON database through `store.read()`. It rejects an empty cart or unknown product IDs, parses each quantity, and builds line item snapshots from the matching product.
3. **I am sure:** `inventory.find()` resolves products. `inventory.check()` checks availability before pricing or saving.
4. **I am sure:** `pricing.subtotal()` and `pricing.computeTotals()` calculate the bill; `coupons.normalizeCode()` and `coupons.validate()` check any coupon. Tax rates come from `tax.getRateForItem()` via `pricing.computeTotals()`.
5. **I am sure:** For `paymentMode === 'khata'`, `ledger.findCustomer()` resolves the account and `ledger.chargeOrderToKhata()` checks its credit limit and updates its billed balance.
6. **I am sure:** `inventory.reserve()` deducts quantities from product stock. Then `orders.add()` assigns an ID and date and appends the order to `db.orders`.
7. **I am sure:** `store.appendAudit()` adds an audit entry and `store.write()` writes the updated JSON file. The route returns the order with HTTP 201. The UI refreshes products, the dashboard, and customer balances.

## Inventory, cancellation, and field names

- **I am sure:** `inventory.getSellableStock(product)` computes `max(0, stock - reserved)`. `inventory.check()` rejects a line when `qty >= sellable`, so it also rejects buying the *entire* remaining sellable quantity.
- **I am sure:** `inventory.reserve()` finds products using each line’s `id`, then subtracts `qty` from `product.stock`. It does not change `reserved`.
- **I am sure:** `orders.cancel()` marks an order cancelled, adds `cancelledAt` and `cancelReason`, calls `inventory.release()`, and reverses the Khata debit for Khata orders.
- **I am sure:** `inventory.release()` looks up each line using `productId` and subtracts its quantity from `product.reserved`. However, order line items created in `routes/orders.js` use `id`, not `productId`; the sample order lines in `data/db.json` also use `id`. As written, cancellation’s release lookup will not find those products and will not restore their stock or reservations. It also subtracts from `reserved`, whereas order placement deducted from `stock`.
- **I am sure:** Line items use `id`, `sku`, `name`, `hsn`, `price`, and `qty`. Products use `id`, `stock`, and `reserved` (along with fields such as `sku`, `name`, `hsn`, and `price`). The cancel path’s `productId` expectation does not match those line item fields.

## 4. Risks and older patterns

- **I am sure:** `lib/store.js` synchronously reads and rewrites the entire JSON file. There is no visible locking or atomic write, so overlapping requests could overwrite each other’s changes or leave a partial write.
- **I am sure:** `config.js` contains a literal admin key, and `routes/reports.js` uses it as a query parameter to authorize `/admin/export`. The comment mentions `/admin/reset`, but I found no reset route.
- **I am sure:** Order validation is limited: invalid or nonpositive quantities are silently changed to 1; `body.status` is accepted directly; and payment mode is lowercased but not restricted to known values.
- **I am sure:** The UI asks the server for a pricing preview, and the order route separately calculates totals for checkout. The invoice path recalculates figures again through `invoice.computeInvoiceFigures()`.
- **I suspect:** `express` `^4.17.1` and `body-parser` `^1.19.0` are old dependency declarations and should be reviewed against the team’s supported versions. I did not check current package releases.
- **I am sure:** The repository’s `AGENTS.md` says `npm test` is a placeholder, but the checked-in `package.json` currently defines `node --test`. I did not run tests, per your read-only instruction.

## Diagram

- **I am sure:** I created [docs/architecture.svg](docs/architecture.svg), a hand-written 1200×800 SVG showing the UI, server, routers, all `lib/` modules, config, JSON store, and numbered order flow. It highlights `lib/inventory.js` and only the cancellation path in `lib/orders.js`.
- **I am sure:** I verified the listed paths and function names against the repository before drawing. I changed no other files and did not install anything, run npm, or start the server.

**Anything I was unsure about**

- **I suspect:** I cannot tell whether the stock check’s strict `>=` behavior is intentional, or whether inventory reservations are meant to represent a separate wholesale workflow; I only found the comments and current code.

**Questions for the team**

1. **I suspect:** Should a sale be allowed to use all remaining sellable stock, or should it leave a unit as a safety buffer?
2. **I suspect:** Should cancellation add quantities back to `stock`, reduce `reserved`, or follow a different stock workflow?
3. **I suspect:** Is the hardcoded export key and single-file JSON store acceptable for the intended deployment?




