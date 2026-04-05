const PDFDocument = require('pdfkit');
const fs = require('fs');

try {
  const doc = new PDFDocument({ margin: 60, size: 'A4', bufferPages: true });
  doc.pipe(fs.createWriteStream('test.pdf'));
  doc.text('Hello World');

  const pageRange = doc.bufferedPageRange();
  console.log('Page Range:', pageRange);

  for (let i = pageRange.start; i < pageRange.start + pageRange.count; i++) {
    doc.switchToPage(i);
    doc.text('Footer');
  }

  doc.end();
  console.log('Success');
} catch (e) {
  console.error('Error:', e);
}
