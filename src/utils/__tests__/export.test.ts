import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../validation';
import {
  CSV_HEADERS,
  escapeCsvCell,
  neutralizeCsvFormula,
  resultsToCsv,
  resultsToTsv,
} from '../export';

describe('CSV and TSV export utilities', () => {
  it('neutralizes spreadsheet formula injection characters', () => {
    expect(neutralizeCsvFormula('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(neutralizeCsvFormula('+1+1')).toBe("'+1+1");
    expect(neutralizeCsvFormula('-1+1')).toBe("'-1+1");
    expect(neutralizeCsvFormula('@malicious')).toBe("'@malicious");
    expect(neutralizeCsvFormula('L22210MH1995PLC084781')).toBe('L22210MH1995PLC084781');
  });

  it('properly quotes and escapes commas, quotes, and newlines in CSV cells', () => {
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    expect(escapeCsvCell('Line1\nLine2')).toBe('"Line1\nLine2"');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('exports accurate headers and rows for mixed CIN, LLPIN, duplicate, and malicious inputs', () => {
    const batch = validateBatch(
      [
        'L22210MH1995PLC084781',
        'AAA-0001',
        'l22210mh1995plc084781',
        '=CMD|"/C calc"!A0',
      ].join('\n'),
      2026,
    );

    const csv = resultsToCsv(batch.results);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(5);
    expect(lines[0]).toBe(CSV_HEADERS.join(','));
    expect(lines[1]).toContain('L22210MH1995PLC084781,Valid,CIN,Company,Listed,Maharashtra (MH),1995,Public Limited Company (PLC),22210,084781,No');
    expect(lines[2]).toContain('AAA-0001,Valid,LLPIN,LLP,Not applicable,Not encoded,Not encoded,Not applicable,Not encoded,0001,No');
    expect(lines[3]).toContain('Yes (duplicate of line 1)');
    expect(lines[4]).toContain("'=CMD|");
  });

  it('exports tab-separated text safely without embedded newlines or tabs breaking columns', () => {
    const batch = validateBatch('L22210MH1995PLC084781\nAAA-0001', 2026);
    const tsv = resultsToTsv(batch.results);
    const rows = tsv.split('\n');
    expect(rows).toHaveLength(3);
    expect(rows[0]?.split('\t')).toHaveLength(CSV_HEADERS.length);
    expect(rows[1]?.split('\t')).toHaveLength(CSV_HEADERS.length);
    expect(rows[2]?.split('\t')).toHaveLength(CSV_HEADERS.length);
  });
});
