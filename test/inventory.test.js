'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: check accepts qty equal to sellable stock', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects qty above sellable stock', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts zero qty when sellable stock is positive', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: stock 4 and reserved 3 allows the remaining qty 1', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: reserve then cancel restores a pending order to stock exactly once', function () {
  const product = { id: 7, sku: 'RICE-007', name: 'Rice', hsn: '1006', price: 20, stock: 4, reserved: 3 };
  const item = { id: 7, sku: 'RICE-007', name: 'Rice', hsn: '1006', price: 20, qty: 1 };
  const db = {
    products: [product],
    orders: [{ id: 41, status: 'pending', paymentMode: 'cash', items: [item], total: 20 }]
  };

  const before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, db.orders[0].items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, 41, 'characterization');
  const afterCancel = { stock: product.stock, reserved: product.reserved };
  const secondResult = orders.cancel(db, 41, 'duplicate cancellation');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
  assert.equal(secondResult.ok, false);
  assert.deepEqual(afterSecondCancel, afterCancel);
});

test('FIXED BEHAVIOUR: check accepts exactly the remaining sellable stock and rejects more', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('FIXED BEHAVIOUR: check sums duplicate product lines before allowing a sale', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.equal(inventory.check(products, [{ id: 1, qty: 1 }, { id: 1, qty: 1 }]).ok, false);
});

test('FIXED BEHAVIOUR: cancelling a pending order restores stock exactly once', function () {
  const product = { id: 7, sku: 'RICE-007', name: 'Rice', hsn: '1006', price: 20, stock: 4, reserved: 3 };
  const item = { id: 7, sku: 'RICE-007', name: 'Rice', hsn: '1006', price: 20, qty: 1 };
  const db = {
    products: [product],
    orders: [{ id: 41, status: 'pending', paymentMode: 'cash', items: [item], total: 20 }]
  };

  const before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, db.orders[0].items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, 41, 'characterization');
  const afterCancel = { stock: product.stock, reserved: product.reserved };
  const secondResult = orders.cancel(db, 41, 'duplicate cancellation');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
  assert.equal(secondResult.ok, false);
  assert.deepEqual(afterSecondCancel, afterCancel);
});
