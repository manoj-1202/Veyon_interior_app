import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type ReportMetrics = { collected: number; outstanding: number; active: number; customers: number; quotations: number };
type ReportCategory = { name: string; value: number };
type ReportInvoice = { invoice_number: string; project_title: string; project_type: string; project_stage: string; grand_total: number; total_paid: number; balance_due: number; customer: string };

const formatINR = (amount: number) => `INR ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;

export function generateDashboardReportPDF(metrics: ReportMetrics, categories: ReportCategory[], invoices: ReportInvoice[], monthlyIncome: [string, number][]) {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 14;
  const green: [number, number, number] = [31, 91, 71];
  const ink: [number, number, number] = [39, 48, 43];

  pdf.setFillColor(...green); pdf.rect(0, 0, pageWidth, 30, 'F');
  pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(17);
  pdf.text('VEYON INTERIORS', margin, 13);
  pdf.setFontSize(11); pdf.text('FULL BUSINESS REPORT', margin, 22);
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8);
  pdf.text(`Generated ${new Date().toLocaleDateString('en-IN')}`, pageWidth - margin, 20, { align: 'right' });

  let y = 38;
  pdf.setTextColor(...ink); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text('Business summary', margin, y);
  autoTable(pdf, {
    startY: y + 3,
    body: [
      ['Total income received', formatINR(metrics.collected), 'Outstanding balance', formatINR(metrics.outstanding)],
      ['Invoices / projects', String(invoices.length), 'Active projects', String(metrics.active)],
      ['Customers', String(metrics.customers), 'Saved quotations', String(metrics.quotations)],
    ],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 3, textColor: ink, lineColor: [222, 228, 223] },
    columnStyles: { 0: { fontStyle: 'bold' }, 2: { fontStyle: 'bold' } },
    margin: { left: margin, right: margin },
  });
  y = ((pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 25) + 8;

  pdf.setTextColor(...ink); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text('Income by month', margin, y);
  autoTable(pdf, {
    startY: y + 3,
    head: [['Month', 'Income received']],
    body: monthlyIncome.length ? monthlyIncome.map(([month, amount]) => [new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), formatINR(amount)]) : [['No receipts recorded', formatINR(0)]],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 3, textColor: ink, lineColor: [222, 228, 223] },
    headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 1: { halign: 'right' } },
    margin: { left: margin, right: margin },
  });
  y = ((pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 20) + 8;

  if (y > pageHeight - 45) { pdf.addPage(); y = 18; }
  pdf.setTextColor(...ink); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text('Product / work category totals', margin, y);
  autoTable(pdf, {
    startY: y + 3,
    head: [['Product / work category', 'Invoice value']],
    body: categories.length ? categories.map((category) => [category.name, formatINR(category.value)]) : [['No invoice items recorded', formatINR(0)]],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 3, textColor: ink, lineColor: [222, 228, 223] },
    headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 1: { halign: 'right' } },
    margin: { left: margin, right: margin },
  });
  y = ((pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || y + 20) + 8;

  if (y > pageHeight - 45) { pdf.addPage(); y = 18; }
  pdf.setTextColor(...ink); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.text('Invoice and project details', margin, y);
  autoTable(pdf, {
    startY: y + 3,
    head: [['Invoice', 'Project', 'Customer', 'Stage', 'Total', 'Paid', 'Balance']],
    body: invoices.length ? invoices.map((invoice) => [invoice.invoice_number, invoice.project_title, invoice.customer, invoice.project_stage.split('_').join(' '), formatINR(invoice.grand_total), formatINR(invoice.total_paid), formatINR(invoice.balance_due)]) : [['No invoices recorded', '', '', '', '', '', '']],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 6.5, cellPadding: 2, textColor: ink, lineColor: [222, 228, 223], overflow: 'linebreak' },
    headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 22 }, 1: { cellWidth: 35 }, 2: { cellWidth: 28 }, 3: { cellWidth: 20 }, 4: { cellWidth: 25, halign: 'right' }, 5: { cellWidth: 25, halign: 'right' }, 6: { cellWidth: 25, halign: 'right' } },
    margin: { left: margin, right: margin },
  });

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7); pdf.setTextColor(100, 110, 104);
    pdf.text('Veyon Interiors | Full business report', margin, pageHeight - 8);
    pdf.text(`${page} / ${pages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }
  pdf.save(`Veyon-Interiors-Full-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
