import { describe, expect, it } from 'vitest';
import {
  MAX_BATCH_LINES,
  validateBatch,
  validateIdentifier,
} from '../index';

const REF_YEAR = 2026;

describe('CIN structural validation and decoding', () => {
  it('validates real-world listed public company CINs', () => {
    const tcs = validateIdentifier('L22210MH1995PLC084781', 1, REF_YEAR);
    expect(tcs.isValid).toBe(true);
    expect(tcs.kind).toBe('CIN');
    expect(tcs.entityType).toBe('Company');
    expect(tcs.listingStatus).toBe('Listed');
    expect(tcs.industryCode).toBe('22210');
    expect(tcs.stateCode).toBe('MH');
    expect(tcs.state).toBe('Maharashtra (MH)');
    expect(tcs.yearOfIncorporation).toBe('1995');
    expect(tcs.companyTypeCode).toBe('PLC');
    expect(tcs.companyType).toBe('Public Limited Company (PLC)');
    expect(tcs.registrationNumber).toBe('084781');
    expect(tcs.errors).toHaveLength(0);
    expect(tcs.warnings).toHaveLength(0);
    expect(tcs.segments).toHaveLength(6);

    const infosys = validateIdentifier('L85110KA1981PLC013115', 1, REF_YEAR);
    expect(infosys.isValid).toBe(true);
    expect(infosys.state).toBe('Karnataka (KA)');
    expect(infosys.yearOfIncorporation).toBe('1981');
  });

  it('validates all documented active company classification codes', () => {
    const codes: Array<[string, string]> = [
      ['PTC', 'Private Limited Company (PTC)'],
      ['PLC', 'Public Limited Company (PLC)'],
      ['OPC', 'One Person Company (OPC)'],
      ['GOI', 'Government of India Company (GOI)'],
      ['SGC', 'State Government Company (SGC)'],
      ['FTC', 'Subsidiary of Foreign Company (FTC)'],
      ['NPL', 'Not-for-Profit / Section 8 Company (NPL)'],
      ['FLC', 'Financial Leasing Company (Public) (FLC)'],
      ['GAP', 'General Association (Public) (GAP)'],
      ['GAT', 'General Association (Private) (GAT)'],
      ['ULL', 'Public Unlimited Liability Company (ULL)'],
      ['ULT', 'Private Unlimited Liability Company (ULT)'],
    ];

    for (const [code, label] of codes) {
      const res = validateIdentifier(`U72900DL2020${code}123456`, 1, REF_YEAR);
      expect(res.isValid, `expected ${code} to be valid`).toBe(true);
      expect(res.companyType).toBe(label);
    }
  });

  it('flags legacy company classification ULC with warning while keeping structurally valid', () => {
    const res = validateIdentifier('U72900DL2005ULC123456', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.companyType).toBe('Unlimited Liability Company (ULC)');
    expect(res.warnings.some((w) => w.code === 'CIN_LEGACY_COMPANY_TYPE')).toBe(true);
  });

  it('flags legacy, alternate, and sub-ROC state codes transparently with warnings', () => {
    const cases: Array<[string, string]> = [
      ['OR', 'Odisha (OR)'],
      ['UR', 'Uttarakhand (UR)'],
      ['BH', 'Bihar (BH)'],
      ['TG', 'Telangana (TG)'],
      ['CG', 'Chhattisgarh (CG)'],
      ['PN', 'Maharashtra (ROC Pune) (PN)'],
      ['TZ', 'Tamil Nadu (ROC Coimbatore) (TZ)'],
      ['DD', 'Daman and Diu (DD)'],
      ['DN', 'Dadra and Nagar Haveli (DN)'],
    ];

    for (const [code, expectedState] of cases) {
      const res = validateIdentifier(`U72900${code}2018PTC123456`, 1, REF_YEAR);
      expect(res.isValid, `expected state code ${code} to be structurally valid`).toBe(true);
      expect(res.state).toBe(expectedState);
      expect(res.warnings.length).toBeGreaterThan(0);
    }
  });

  it('adds contextual warnings for pre-2014 OPC and Telangana codes without hard-failing', () => {
    const opc = validateIdentifier('U72900DL2010OPC123456', 1, REF_YEAR);
    expect(opc.isValid).toBe(true);
    expect(opc.warnings.some((w) => w.code === 'CIN_OPC_PRE_2014')).toBe(true);

    const ts = validateIdentifier('U72900TS2005PTC123456', 1, REF_YEAR);
    expect(ts.isValid).toBe(true);
    expect(ts.warnings.some((w) => w.code === 'CIN_TELANGANA_PRE_2014')).toBe(true);
  });

  it('normalizes lowercase and leading/trailing whitespace while preserving raw input', () => {
    const raw = '  l22210mh1995plc084781\t ';
    const res = validateIdentifier(raw, 3, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.raw).toBe(raw);
    expect(res.trimmed).toBe('l22210mh1995plc084781');
    expect(res.normalized).toBe('L22210MH1995PLC084781');
    expect(res.wasNormalized).toBe(true);
    expect(res.wasTrimmed).toBe(true);
    expect(res.wasCaseChanged).toBe(true);
    expect(res.lineNumber).toBe(3);
  });

  it('detects invalid CIN lengths (too short and too long)', () => {
    const shortCin = validateIdentifier('L22210MH1995PLC08478', 1, REF_YEAR);
    expect(shortCin.isValid).toBe(false);
    expect(shortCin.kind).toBe('CIN');
    expect(shortCin.errors.some((e) => e.code === 'CIN_INVALID_LENGTH')).toBe(true);

    const longCin = validateIdentifier('L22210MH1995PLC0847819', 1, REF_YEAR);
    expect(longCin.isValid).toBe(false);
    expect(longCin.errors.some((e) => e.code === 'CIN_INVALID_LENGTH')).toBe(true);
  });

  it('reports every individual component error on a multi-fault CIN', () => {
    const res = validateIdentifier('X00000ZZ2099XYZ000000', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.kind).toBe('CIN');
    const codes = res.errors.map((e) => e.code);
    expect(codes).toContain('CIN_INVALID_LISTING_STATUS');
    expect(codes).toContain('CIN_IMPOSSIBLE_INDUSTRY_CODE');
    expect(codes).toContain('CIN_UNKNOWN_STATE_CODE');
    expect(codes).toContain('CIN_IMPOSSIBLE_YEAR');
    expect(codes).toContain('CIN_UNSUPPORTED_COMPANY_TYPE');
    expect(codes).toContain('CIN_IMPOSSIBLE_REG_NUMBER');
  });

  it('rejects unsupported company classifications and unknown state codes', () => {
    const badType = validateIdentifier('U72900MH2020LLP123456', 1, REF_YEAR);
    expect(badType.isValid).toBe(false);
    expect(badType.errors.some((e) => e.code === 'CIN_UNSUPPORTED_COMPANY_TYPE')).toBe(true);
    expect(badType.companyType).toBe('Unknown');

    const badState = validateIdentifier('U72900XX2020PTC123456', 1, REF_YEAR);
    expect(badState.isValid).toBe(false);
    expect(badState.errors.some((e) => e.code === 'CIN_UNKNOWN_STATE_CODE')).toBe(true);
    expect(badState.state).toBe('Unknown');
  });

  it('rejects incorporation years before 1850 and in the future', () => {
    const pre1850 = validateIdentifier('U72900MH1849PTC123456', 1, REF_YEAR);
    expect(pre1850.isValid).toBe(false);
    expect(pre1850.errors.some((e) => e.code === 'CIN_IMPOSSIBLE_YEAR')).toBe(true);

    const exact1850 = validateIdentifier('U72900MH1850PTC123456', 1, REF_YEAR);
    expect(exact1850.isValid).toBe(true);

    const future = validateIdentifier(`U72900MH${REF_YEAR + 1}PTC123456`, 1, REF_YEAR);
    expect(future.isValid).toBe(false);
    expect(future.errors.some((e) => e.code === 'CIN_IMPOSSIBLE_YEAR')).toBe(true);
  });

  it('rejects internal spaces or symbols inside a 21-character CIN without silently stripping them', () => {
    const res = validateIdentifier('U72900 MH2020PTC12345', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.code === 'CIN_INVALID_CHARS')).toBe(true);
  });
});

describe('LLPIN structural validation and decoding', () => {
  it('validates official AAA-NNNN LLPIN format without inventing encoded fields', () => {
    const res = validateIdentifier('AAA-0001', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.kind).toBe('LLPIN');
    expect(res.entityType).toBe('LLP');
    expect(res.listingStatus).toBe('Not applicable');
    expect(res.state).toBe('Not encoded');
    expect(res.yearOfIncorporation).toBe('Not encoded');
    expect(res.companyType).toBe('Not applicable');
    expect(res.registrationNumber).toBe('0001');
    expect(res.errors).toHaveLength(0);
  });

  it('normalizes lowercase and padded LLPINs', () => {
    const res = validateIdentifier('  aas-2513  ', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.normalized).toBe('AAS-2513');
    expect(res.wasNormalized).toBe(true);
  });

  it('flags missing hyphen separator without silently inserting one', () => {
    const res = validateIdentifier('AAA0001', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.kind).toBe('LLPIN');
    expect(res.errors.some((e) => e.code === 'LLPIN_MISSING_HYPHEN')).toBe(true);
  });

  it('rejects wrong separator, invalid prefix, non-numeric suffix, all-zero sequence, and wrong length', () => {
    expect(validateIdentifier('AAA_0001', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_INVALID_SEPARATOR',
    );
    expect(validateIdentifier('12A-0001', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_INVALID_PREFIX',
    );
    expect(validateIdentifier('AAA-12B4', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_INVALID_DIGITS',
    );
    expect(validateIdentifier('AAA-0000', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_IMPOSSIBLE_SEQUENCE',
    );
    expect(validateIdentifier('AAA-00001', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_INVALID_LENGTH',
    );
    expect(validateIdentifier('AA-0001', 1, REF_YEAR).errors.map((e) => e.code)).toContain(
      'LLPIN_INVALID_LENGTH',
    );
  });

  it('gives an informative error for FLLPIN-shaped identifiers', () => {
    const res = validateIdentifier('F00001', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.kind).toBe('INVALID');
    expect(res.errors[0]?.code).toBe('UNSUPPORTED_FLLPIN_FORMAT');
  });
});

describe('Malformed, adversarial, and edge-case inputs', () => {
  it('safely handles XSS, SQL injection, formula injection, unicode, and zero-width characters', () => {
    const payloads = [
      '<script>alert(1)</script>',
      "' OR 1=1; --",
      '=CMD|"/C calc"!A0',
      'L22210MH1995PLC084781\u200B',
      '😀🚀💥',
      '   ',
    ];

    for (const payload of payloads) {
      const res = validateIdentifier(payload, 1, REF_YEAR);
      expect(res.isValid).toBe(false);
      expect(res.errors.length).toBeGreaterThan(0);
    }
  });

  it('safely guards against oversized input lines', () => {
    const huge = 'A'.repeat(1000);
    const res = validateIdentifier(huge, 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors[0]?.code).toBe('INPUT_TOO_LONG');
    expect(res.raw.length).toBeLessThanOrEqual(200);
  });

  it('handles non-string input safely without throwing', () => {
    const res = validateIdentifier(null, 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors[0]?.code).toBe('EMPTY_INPUT');
  });
});

describe('Batch validation (mixed inputs, blanks, duplicates, limits)', () => {
  it('handles mixed CINs, LLPINs, blank lines, case normalization, and duplicates', () => {
    const text = [
      'L22210MH1995PLC084781',
      '',
      '   ',
      'aaa-0001',
      '  l22210mh1995plc084781  ',
      'INVALID_123',
      'U74999OR2012PTC015432',
    ].join('\n');

    const out = validateBatch(text, REF_YEAR);
    expect(out.truncated).toBe(false);
    expect(out.summary.totalLines).toBe(7);
    expect(out.summary.blankLinesSkipped).toBe(2);
    expect(out.summary.totalChecked).toBe(5);
    expect(out.summary.validCount).toBe(4);
    expect(out.summary.invalidCount).toBe(1);
    expect(out.summary.cinCount).toBe(3);
    expect(out.summary.llpinCount).toBe(1);
    expect(out.summary.unrecognizedCount).toBe(1);
    expect(out.summary.duplicateCount).toBe(1);
    expect(out.summary.warningCount).toBe(1);

    const dup = out.results[2];
    expect(dup?.isDuplicate).toBe(true);
    expect(dup?.duplicateOfLine).toBe(1);
    expect(dup?.occurrenceCount).toBe(2);
    expect(out.results[0]?.occurrenceCount).toBe(2);
  });

  it('caps batch size at MAX_BATCH_LINES and sets truncated flag', () => {
    const many = Array.from({ length: MAX_BATCH_LINES + 10 }, () => 'AAA-0001').join('\n');
    const out = validateBatch(many, REF_YEAR);
    expect(out.truncated).toBe(true);
    expect(out.results).toHaveLength(MAX_BATCH_LINES);
  });
});
