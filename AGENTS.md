# Agent instructions

## Overview

ShopLedger is a small Express application for POS billing, inventory, customer Khata, and printable GST-style invoices. The server is `server.js`; business logic is in `lib/`, API handlers are in `routes/`, browser assets are in `public/`, and the JSON data store is `data/db.json`.

## Run command

Install dependencies with `npm install`, then run the app with:

```sh
npm start
```

The app listens on port 3000 by default; set `PORT` to override it.

## Test command

Run the project test script with:

```sh
npm test
```

Currently, `npm test` is a placeholder and exits with an error because no test suite is configured.

## Rules

- Tests must never read from or write to the working `data/db.json` as mutable test state. Tests that need a database must use a temporary copy in a temporary directory and clean it up afterward.
- Keep changes minimal and scoped to the requested work.
- Make one bug fix per commit; do not combine unrelated bug fixes in a commit.
- Run all tests before finishing a code change, and report any tests that cannot pass or are not configured.
