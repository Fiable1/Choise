const PDFDocument = require('pdfkit');
const { formatDateTime } = require('../utils/helpers');

const COLORS = { primary: '#f97316', secondary: '#1f2937', gray: '#6b7280', lightGray: '#f3f4f6', white: '#ffffff' };

const generateReceipt = async (sale, res) => {
  const doc = new PDFDocument({ margin: 50, size: [400, 550] });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=receipt-${sale.invoiceNumber}.pdf`);
  doc.pipe(res);

  doc.rect(0, 0, 400, 80).fill(COLORS.secondary);
  doc.fontSize(20).fillColor(COLORS.white).font('Helvetica-Bold').text('SalesPro SMS', 50, 20, { align: 'center' });
  doc.fontSize(10).fillColor(COLORS.lightGray).text('Sales Record Management System', 50, 45, { align: 'center' });

  doc.moveDown(2);
  doc.fontSize(14).fillColor(COLORS.primary).font('Helvetica-Bold').text('SALES RECEIPT', { align: 'center' });
  doc.moveDown(1);

  const addField = (label, value) => {
    doc.fontSize(9).fillColor(COLORS.gray).font('Helvetica').text(label, 60, doc.y, { continued: true });
    doc.fontSize(9).fillColor(COLORS.secondary).font('Helvetica-Bold').text(`  ${value}`);
    doc.moveDown(0.3);
  };

  addField('Invoice Number:', sale.invoiceNumber);
  addField('Date:', formatDateTime(sale.salesDate));
  doc.moveDown(0.3);
  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Sale Details');
  doc.moveDown(0.5);
  addField('Customer:', sale.customerName);
  addField('Product:', sale.productName);
  addField('Quantity:', String(sale.quantitySold));
  addField('Unit Price:', `$${sale.unitPrice.toFixed(2)}`);
  addField('Payment Method:', sale.paymentMethod);

  doc.moveDown(0.3);
  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);

  doc.fontSize(12).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Total Amount:', { align: 'right' });
  doc.fontSize(14).fillColor(COLORS.primary).font('Helvetica-Bold').text(`$${sale.totalAmountPaid.toFixed(2)}`, { align: 'right' });

  doc.moveDown(2);
  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);
  doc.fontSize(8).fillColor(COLORS.gray).font('Helvetica').text('Thank you for your purchase!', { align: 'center' });
  doc.text('This is a computer-generated receipt', { align: 'center' });

  doc.end();
};

module.exports = { generateReceipt };
