import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { ParsedData } from './parser';
import type { Insight } from './insights';

export async function downloadReport(
  chartRef: HTMLElement | null,
  _insightsRef: HTMLElement | null,
  _dataRef: HTMLElement | null,
  data: ParsedData,
  insights: Insight[],
  showForecast: boolean
): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  let y = margin;

  // Title
  pdf.setFontSize(22);
  pdf.setTextColor(0, 212, 170); // arkad-accent
  pdf.text('Arkad — Data Analysis Report', margin, y);
  y += 10;

  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text(
    `Generated ${new Date().toLocaleDateString()} • ${data.rows.length} rows • ${data.headers.length} columns${showForecast ? ' • Includes forecast' : ''}`,
    margin,
    y
  );
  y += 15;

  // Chart section
  if (chartRef) {
    try {
      const chartCanvas = await html2canvas(chartRef, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#16161d',
        logging: false,
      });
      const chartImg = chartCanvas.toDataURL('image/png');
      const imgWidth = pageWidth - margin * 2;
      const maxChartHeight = 90;
      const imgHeight = Math.min(
        (chartCanvas.height * imgWidth) / chartCanvas.width,
        maxChartHeight
      );
      if (y + imgHeight > pageHeight - margin) {
        pdf.addPage();
        y = margin;
      }
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Charts', margin, y);
      y += 6;
      pdf.addImage(chartImg, 'PNG', margin, y, imgWidth, imgHeight);
      y += imgHeight + 10;
    } catch (err) {
      pdf.setFontSize(12);
      pdf.text('Charts (capture skipped)', margin, y);
      y += 10;
    }
  }

  // Insights section
  pdf.setFontSize(14);
  pdf.text('AI Insights', margin, y);
  y += 8;

  pdf.setFontSize(10);
  pdf.setTextColor(60, 60, 60);
  for (const insight of insights.slice(0, 8)) {
    if (y > pageHeight - 25) {
      pdf.addPage();
      y = margin;
    }
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 0, 0);
    pdf.text(insight.title, margin, y);
    y += 5;
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(80, 80, 80);
    const lines = pdf.splitTextToSize(insight.description, pageWidth - margin * 2);
    pdf.text(lines, margin, y);
    y += lines.length * 5 + 3;
  }
  y += 5;

  // Data preview
  pdf.setFontSize(14);
  pdf.setTextColor(0, 0, 0);
  pdf.text('Data Preview', margin, y);
  y += 8;

  const colCount = data.headers.length;
  const colWidth = Math.min((pageWidth - margin * 2) / colCount, 30);
  const rowHeight = 6;
  const maxRows = 15;

  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'bold');
  data.headers.forEach((h, i) => {
    pdf.text(String(h).slice(0, 12), margin + i * colWidth, y);
  });
  y += rowHeight;

  pdf.setFont('helvetica', 'normal');
  for (let r = 0; r < Math.min(data.rows.length, maxRows); r++) {
    if (y > pageHeight - 15) {
      pdf.addPage();
      y = margin;
    }
    const row = data.rows[r];
    data.headers.forEach((h, i) => {
      pdf.text(String(row[h] ?? '').slice(0, 12), margin + i * colWidth, y);
    });
    y += rowHeight;
  }

  if (data.rows.length > maxRows) {
    y += 3;
    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);
    pdf.text(`Showing ${maxRows} of ${data.rows.length} rows`, margin, y);
  }

  pdf.save(`Arkad-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
