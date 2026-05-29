const PDFDocument = require('pdfkit');
const { generateReceiptNumber, formatDateTime } = require('../utils/helpers');

const COLORS = {
  primary: '#f97316',
  secondary: '#1f2937',
  success: '#16a34a',
  danger: '#dc2626',
  gray: '#6b7280',
  lightGray: '#f3f4f6',
  white: '#ffffff'
};

const generateReceipt = async (transaction, res) => {
  const doc = new PDFDocument({ margin: 50, size: [400, 600] });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=receipt-${transaction.receiptNumber || generateReceiptNumber()}.pdf`);
  doc.pipe(res);

  doc.rect(0, 0, 400, 80).fill(COLORS.secondary);
  doc.fontSize(20).fillColor(COLORS.white).font('Helvetica-Bold').text('StockHub SMS', 50, 20, { align: 'center' });
  doc.fontSize(10).fillColor(COLORS.lightGray).text('Stock Management System', 50, 45, { align: 'center' });

  doc.moveDown(2);
  doc.fontSize(14).fillColor(COLORS.primary).font('Helvetica-Bold').text('TRANSACTION RECEIPT', { align: 'center' });
  doc.moveDown(1);

  doc.fontSize(10).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Receipt Number:');
  doc.fontSize(10).fillColor(COLORS.gray).font('Helvetica').text(transaction.receiptNumber || generateReceiptNumber());
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Date & Time:');
  doc.fontSize(10).fillColor(COLORS.gray).font('Helvetica').text(formatDateTime(transaction.transactionDate));
  doc.moveDown(1);

  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);

  doc.fontSize(10).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Transaction Details');
  doc.moveDown(0.5);

  const addField = (label, value) => {
    doc.fontSize(9).fillColor(COLORS.gray).font('Helvetica').text(label, 60, doc.y, { continued: true });
    doc.fontSize(9).fillColor(COLORS.secondary).font('Helvetica-Bold').text(`  ${value}`);
    doc.moveDown(0.3);
  };

  addField('Product Code:', transaction.productCode);
  addField('Product Name:', transaction.productName);
  addField('Warehouse:', transaction.warehouseName);
  addField('Transaction Type:', transaction.transactionType);
  addField('Quantity Moved:', String(transaction.quantityMoved));
  addField('Unit Price:', `$${(transaction.unitPrice || 0).toFixed(2)}`);
  
  doc.moveDown(0.3);
  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);

  doc.fontSize(12).fillColor(COLORS.secondary).font('Helvetica-Bold').text('Total Value:', { align: 'right' });
  doc.fontSize(14).fillColor(COLORS.primary).font('Helvetica-Bold').text(
    `$${(transaction.quantityMoved * (transaction.unitPrice || 0)).toFixed(2)}`, 
    { align: 'right' }
  );
  
  doc.moveDown(2);
  doc.rect(50, doc.y, 300, 1).fill(COLORS.lightGray);
  doc.moveDown(0.5);

  doc.fontSize(8).fillColor(COLORS.gray).font('Helvetica').text('Thank you for using StockHub SMS', { align: 'center' });
  doc.text('This is a computer-generated receipt', { align: 'center' });

  doc.end();
};

module.exports = { generateReceipt };
