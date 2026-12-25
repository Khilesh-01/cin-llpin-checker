import type { ValidationResult } from '../validation/types';

export const CSV_HEADERS = [
  'Line Number',
  'Original Identifier',
  'Normalized Identifier',
  'Status',
  'Identifier Kind',
  'Entity Type',
  'Listing Status (Identifier-Encoded)',
  'State',
  'Year of Incorporation',
  'Company Type',
  'Industry Code (NIC)',
  'Registration Number',
  'Duplicate',
  'Validation Errors',
  'Warnings / Notes',
] as const;

/**
 * Prevents spreadsheet formula injection (CWE-1236) when exported CSVs are opened
 * in Excel, LibreOffice, or Google Sheets.
 */
export function neutralizeCsvFormula(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = neutralizeCsvFormula(str);
  const needsQuotes = /[",\r\n]/.test(safe);
  const escaped = safe.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function formatIssues(issues: ValidationResult['errors']): string {
  if (issues.length === 0) return '';
  return issues.map((issue) => issue.message).join(' | ');
}

export function resultsToCsv(results: ValidationResult[]): string {
  const rows: string[] = [CSV_HEADERS.map((header) => escapeCsvCell(header)).join(',')];

  for (const r of results) {
    const duplicateLabel = r.isDuplicate
      ? `Yes (duplicate of line ${r.duplicateOfLine ?? '?'})`
      : 'No';

    const row = [
      r.lineNumber,
      r.raw,
      r.normalized,
      r.isValid ? 'Valid' : 'Invalid',
      r.kind,
      r.entityType,
      r.listingStatus,
      r.state,
      r.yearOfIncorporation,
      r.companyType,
      r.industryCode ?? (r.kind === 'LLPIN' ? 'Not encoded' : ''),
      r.registrationNumber ?? '',
      duplicateLabel,
      formatIssues(r.errors),
      formatIssues(r.warnings),
    ];

    rows.push(row.map((cell) => escapeCsvCell(cell)).join(','));
  }

  return rows.join('\r\n');
}

export function resultsToTsv(results: ValidationResult[]): string {
  const sanitizeTsv = (value: string | number | null | undefined): string => {
    const str = value === null || value === undefined ? '' : String(value);
    return str.replace(/[\t\r\n]+/g, ' ');
  };

  const lines: string[] = [CSV_HEADERS.map((h) => sanitizeTsv(h)).join('\t')];

  for (const r of results) {
    const duplicateLabel = r.isDuplicate
      ? `Yes (duplicate of line ${r.duplicateOfLine ?? '?'})`
      : 'No';

    lines.push(
      [
        r.lineNumber,
        r.raw,
        r.normalized,
        r.isValid ? 'Valid' : 'Invalid',
        r.kind,
        r.entityType,
        r.listingStatus,
        r.state,
        r.yearOfIncorporation,
        r.companyType,
        r.industryCode ?? (r.kind === 'LLPIN' ? 'Not encoded' : ''),
        r.registrationNumber ?? '',
        duplicateLabel,
        formatIssues(r.errors),
        formatIssues(r.warnings),
      ]
        .map((cell) => sanitizeTsv(cell))
        .join('\t'),
    );
  }

  return lines.join('\n');
}

export function downloadCsvFile(results: ValidationResult[], filename = 'cin-llpin-validation-results.csv'): void {
  const csv = resultsToCsv(results);
  // Add UTF-8 BOM for clean Excel compatibility
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
