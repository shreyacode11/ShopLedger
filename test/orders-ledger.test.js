'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function settlementDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 232.01,
      totalBilled: 2200,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test.skip('CURRENT BEHAVIOUR (pre-fix): orders.list sorts mixed DD/MM/YYYY dates by their raw strings', function () {
  const result = orders.list(orderDb());
  assert.deepEqual(result.map((order) => order.date), [
    '30/01/2022', '28/12/2021', '15/03/2022'
  ]);
});

test.skip('CURRENT BEHAVIOUR (pre-fix): orders.list from YYYY-MM-DD compares normalized DD/MM/YYYY strings', function () {
  const result = orders.list(orderDb(), { from: '2022-01-30' });
  assert.deepEqual(result.map((order) => order.date), ['30/01/2022']);
});

test.skip('CURRENT BEHAVIOUR (pre-fix): orders.list to YYYY-MM-DD includes earlier dates by raw string comparison', function () {
  const result = orders.list(orderDb(), { to: '2022-01-30' });
  assert.deepEqual(result.map((order) => order.date), [
    '30/01/2022', '28/12/2021', '15/03/2022'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts HTML dates without validating them', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey('2022-99-99'), '99/99/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement amount updates Meera to ₹732.01', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, 500, 'upi', 'cash desk');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test.skip('CURRENT BEHAVIOUR (pre-fix): string settlement amount concatenates in totalSettled and corrupts balance', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'JSON request body');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, '1200500');
  assert.equal(result.customer.balance, -1198067.99);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero settlement amount is rejected without a settlement entry', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, 0);
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
  assert.equal(db.settlements.length, 0);
});

test('CURRENT BEHAVIOUR: negative settlement amount is rejected without a settlement entry', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, -5);
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
  assert.equal(db.settlements.length, 0);
});

test.skip('CURRENT BEHAVIOUR (pre-fix): non-numeric settlement amount is accepted and corrupts the customer totals', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, 'not-a-number');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, '1200not-a-number');
  assert.equal(Number.isNaN(result.customer.balance), true);
  assert.equal(Number.isNaN(result.settlement.amount), true);
  assert.equal(db.settlements.length, 1);
});


test('FIXED BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates newest first by real date', function () {
  const result = orders.list(orderDb());
  assert.deepEqual(result.map((order) => order.date), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('FIXED BEHAVIOUR: orders.list from YYYY-MM-DD includes that date and later dates', function () {
  const result = orders.list(orderDb(), { from: '2022-01-30' });
  assert.deepEqual(result.map((order) => order.date), ['15/03/2022', '30/01/2022']);
});

test('FIXED BEHAVIOUR: orders.list to YYYY-MM-DD includes that date and earlier dates', function () {
  const result = orders.list(orderDb(), { to: '2022-01-30' });
  assert.deepEqual(result.map((order) => order.date), ['30/01/2022', '28/12/2021']);
});

test('FIXED BEHAVIOUR: string settlement amount is numeric and sets Meera balance to ₹732.01', function () {
  const db = settlementDb();
  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'JSON request body');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: zero, negative, and non-numeric settlement amounts are rejected', function () {
  for (const amount of [0, -5, 'not-a-number']) {
    const db = settlementDb();
    const result = ledger.recordSettlement(db, 1, amount);
    assert.equal(result.ok, false, String(amount));
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
  }
});
