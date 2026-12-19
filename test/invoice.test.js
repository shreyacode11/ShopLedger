const assert = require('node:assert/strict');
const test = require('node:test');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: '#1001 applies the HSN GST slab to each line',
    coupon: '',
    items: [
      { name: 'Tea', price: 140, qty: 2, hsn: '0902', gstRate: null },
      { name: 'Dal', price: 165, qty: 2, hsn: '0713', gstRate: null }
    ],
    invoice: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9, rates: [18, 5], lineTaxes: [50.4, 16.5] },
    checkout: { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  },
  {
    name: '#1002 applies SAVE10 to subtotal before calculating GST',
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 640, qty: 1, hsn: '1006', gstRate: null },
      { name: 'Sunflower oil', price: 190, qty: 2, hsn: '1512', gstRate: null }
    ],
    invoice: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9, rates: [5, 5], lineTaxes: [28.8, 17.1] },
    checkout: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: '#1004 respects the SAVE10 discount cap',
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', price: 1120, qty: 2, hsn: '1508', gstRate: null }
    ],
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: '#1008 remains unchanged when all items use 18% GST',
    coupon: '',
    items: [
      { name: 'Tea', price: 140, qty: 1, hsn: '0902', gstRate: null },
      { name: 'Kokum concentrate', price: 180, qty: 2, hsn: '2106', gstRate: null }
    ],
    invoice: { subtotal: 500, discount: 0, tax: 90, total: 590, rates: [18, 18], lineTaxes: [25.2, 64.8] },
    checkout: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        total: invoiceFigures.total,
        rates: invoiceFigures.rows.map(row => row.gstPercent),
        lineTaxes: invoiceFigures.rows.map(row => row.lineTax)
      },
      scenario.invoice
    );
    assert.deepEqual(
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total
      },
      scenario.checkout
    );
  });
}

test('invoice figures match checkout GST slabs, coupon, subtotal, tax, and total', () => {
  for (const scenario of cases) {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        total: invoiceFigures.total,
        rates: invoiceFigures.rows.map(row => row.gstPercent),
        lineTaxes: invoiceFigures.rows.map(row => row.lineTax)
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total,
        rates: checkoutFigures.lines.map(line => line.gstPercent),
        lineTaxes: checkoutFigures.lines.map(line => line.tax)
      },
      scenario.name
    );
  }
});
