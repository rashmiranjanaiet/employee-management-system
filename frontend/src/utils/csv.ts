type Cell = string | number;

function field(value: Cell): string {
  if (typeof value === 'number') return String(value);
  // Avoid interpreting values such as a department name as spreadsheet formulas.
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function downloadCsv(filename: string, rows: Cell[][]) {
  const csv = rows.map(row => row.map(field).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
