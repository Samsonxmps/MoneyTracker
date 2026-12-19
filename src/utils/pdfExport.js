import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Export the live report DOM element (#report-pdf-root) to a crisp,
 * long single-page PDF so no table rows or charts are ever cut in half.
 */
export async function exportReportToPDF(element, filename = 'MyMoney-Report.pdf') {
  if (!element) {
    throw new Error('Report preview element not found.');
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdfWidthMm = 210; // A4 width in mm
  const pdfHeightMm = Math.max(297, (canvas.height * pdfWidthMm) / canvas.width);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pdfWidthMm, pdfHeightMm],
  });

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidthMm, (canvas.height * pdfWidthMm) / canvas.width);
  pdf.save(filename);
}
