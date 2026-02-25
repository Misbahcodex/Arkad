import * as XLSX from 'xlsx';

export interface ParsedData {
  headers: string[];
  rows: Record<string, string | number>[];
  numericColumns: string[];
  dateColumns: string[];
  raw: unknown[][];
}

export function parseSpreadsheet(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error('No data read');
        
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const raw = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
        
        if (raw.length < 2) {
          throw new Error('Spreadsheet needs at least a header row and one data row');
        }
        
        const headers = raw[0].map((h) => String(h ?? '').trim() || `Col${raw[0].indexOf(h) + 1}`);
        const rows: Record<string, string | number>[] = [];
        
        for (let i = 1; i < raw.length; i++) {
          const row: Record<string, string | number> = {};
          for (let j = 0; j < headers.length; j++) {
            let val = raw[i][j];
            if (val === null || val === undefined) val = '';
            if (typeof val === 'number' && !isNaN(val)) {
              row[headers[j]] = val;
            } else if (typeof val === 'string') {
              const num = parseFloat(val.replace(/[,$%]/g, ''));
              row[headers[j]] = !isNaN(num) ? num : val;
            } else {
              row[headers[j]] = val as string | number;
            }
          }
          rows.push(row);
        }
        
        const numericColumns = headers.filter((h) =>
          rows.some((r) => typeof r[h] === 'number')
        );
        
        const dateColumns = headers.filter((h) => {
          const sample = rows.slice(0, 5).map((r) => r[h]);
          return sample.some((v) => {
            if (typeof v === 'string') {
              const d = new Date(v);
              return !isNaN(d.getTime());
            }
            return false;
          });
        });
        
        resolve({
          headers,
          rows,
          numericColumns,
          dateColumns,
          raw,
        });
      } catch (err) {
        reject(err);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
}
