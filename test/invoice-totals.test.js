const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { after, describe, it } = require('node:test');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shopledger-test-'));
const tempDbPath = path.join(tempDir, 'db.json');
fs.copyFileSync(path.join(__dirname, '..', 'data', 'db.json'), tempDbPath);
const seedDb = JSON.parse(fs.readFileSync(tempDbPath, 'utf8'));

after(() => fs.rmSync(tempDir, { recursive: true, force: true }));

describe('seed order totals', () => {
  for (const order of seedDb.orders) {
    it(`order #${order.id}: stored totals match checkout and invoice`, () => {
      const checkout = pricing.computeTotals(order.items, order.coupon);
      const invoiceFigures = invoice.computeInvoiceFigures(order);

      for (const field of ['subtotal', 'discount', 'tax', 'total']) {
        assert.equal(order[field], checkout[field], `stored ${field} matches checkout`);
        assert.equal(invoiceFigures[field], order[field], `invoice ${field} matches stored order`);
      }
    });
  }
});

describe('requested order regressions', () => {
  const byId = new Map(seedDb.orders.map(order => [order.id, order]));

  it('#1002 has total 963.90 and GST 45.90', () => {
    const order = byId.get(1002);
    const checkout = pricing.computeTotals(order.items, order.coupon);
    assert.equal(checkout.total, 963.90);
    assert.equal(checkout.tax, 45.90);
  });

  it('#1004 SAVE10 discount is capped at 150', () => {
    const order = byId.get(1004);
    assert.equal(pricing.computeTotals(order.items, order.coupon).discount, 150);
  });

  it('#1001 GST is 66.90 and #1007 GST is 127', () => {
    for (const [id, expectedTax] of [[1001, 66.90], [1007, 127]]) {
      const order = byId.get(id);
      assert.equal(pricing.computeTotals(order.items, order.coupon).tax, expectedTax);
    }
  });

  it('#1008 remains unchanged at total 590', () => {
    const order = byId.get(1008);
    assert.equal(pricing.computeTotals(order.items, order.coupon).total, 590);
  });
});
