import type { IdentifierSegment, ValidationIssue, ValidationResult } from './types';

const ASCII_ALPHA_RE = /^[A-Z]+$/;
const ASCII_DIGIT_RE = /^[0-9]+$/;

/**
 * Validates a domestic Indian LLPIN (Limited Liability Partnership Identification Number).
 * Official MCA format: AAA-NNNN (3 uppercase letters, hyphen '-', 4 numeric digits, e.g., AAA-0001).
 *
 * LLPINs are sequential system-assigned identifiers and do NOT encode listing status,
 * state, incorporation year, or company classification.
 */
export function validateLlpin(
  raw: string,
  trimmed: string,
  normalized: string,
  lineNumber: number,
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const segments: IdentifierSegment[] = [];

  const wasTrimmed = raw !== trimmed;
  const wasCaseChanged = trimmed !== normalized;

  // Detect missing hyphen variant (e.g., AAA0001) without silently inserting one
  if (/^[A-Z]{3}[0-9]{4}$/.test(normalized)) {
    errors.push({
      code: 'LLPIN_MISSING_HYPHEN',
      field: 'Separator',
      position: 'Position 4',
      severity: 'error',
      message: 'Missing hyphen separator at position 4. Official MCA LLPIN format is AAA-NNNN (e.g., AAA-0001).',
    });

    const letters = normalized.slice(0, 3);
    const digits = normalized.slice(3, 7);
    segments.push(
      {
        label: 'Prefix',
        position: '1–3',
        value: letters,
        decoded: 'Sequential letters',
        status: 'valid',
      },
      {
        label: 'Separator',
        position: '4',
        value: '—',
        decoded: 'Missing hyphen (-)',
        status: 'invalid',
      },
      {
        label: 'Sequence',
        position: '4–7',
        value: digits,
        decoded: digits === '0000' ? 'Invalid (all zeros)' : `Seq. #${digits}`,
        status: digits === '0000' ? 'invalid' : 'valid',
      },
    );

    if (digits === '0000') {
      errors.push({
        code: 'LLPIN_IMPOSSIBLE_SEQUENCE',
        field: 'Sequence number',
        position: 'Positions 5–8',
        severity: 'error',
        message: 'LLPIN numeric sequence "0000" is invalid. Sequential LLPIN numbers start at 0001.',
      });
    }

    return buildLlpinResult(raw, trimmed, normalized, lineNumber, null, errors, warnings, segments);
  }

  if (normalized.length !== 8) {
    errors.push({
      code: 'LLPIN_INVALID_LENGTH',
      field: 'Length',
      severity: 'error',
      message: `LLPIN must be exactly 8 characters including the hyphen (format AAA-NNNN); received ${normalized.length} character${normalized.length === 1 ? '' : 's'}.`,
    });

    return buildLlpinResult(raw, trimmed, normalized, lineNumber, null, errors, warnings, segments);
  }

  const prefix = normalized.slice(0, 3);
  const separator = normalized.slice(3, 4);
  const digits = normalized.slice(4, 8);

  if (!ASCII_ALPHA_RE.test(prefix)) {
    errors.push({
      code: 'LLPIN_INVALID_PREFIX',
      field: 'Alphabetic prefix',
      position: 'Positions 1–3',
      severity: 'error',
      message: `LLPIN prefix "${prefix}" at positions 1–3 must be exactly 3 ASCII letters (A–Z).`,
    });
    segments.push({
      label: 'Prefix',
      position: '1–3',
      value: prefix,
      decoded: 'Invalid (expected A–Z)',
      status: 'invalid',
    });
  } else {
    segments.push({
      label: 'Prefix',
      position: '1–3',
      value: prefix,
      decoded: 'Sequential series code',
      status: 'valid',
      note: 'MCA assigns sequential 3-letter series prefixes (e.g., AAA, AAB, ..., ACA) independent of state or year.',
    });
  }

  if (separator !== '-') {
    errors.push({
      code: 'LLPIN_INVALID_SEPARATOR',
      field: 'Separator',
      position: 'Position 4',
      severity: 'error',
      message: `Invalid separator "${separator}" at position 4. Must be a hyphen ("-").`,
    });
    segments.push({
      label: 'Separator',
      position: '4',
      value: separator === ' ' ? '␣' : separator,
      decoded: 'Invalid (expected "-")',
      status: 'invalid',
    });
  } else {
    segments.push({
      label: 'Separator',
      position: '4',
      value: '-',
      decoded: 'Hyphen separator',
      status: 'valid',
    });
  }

  let registrationNumber: string | null = null;
  if (!ASCII_DIGIT_RE.test(digits)) {
    errors.push({
      code: 'LLPIN_INVALID_DIGITS',
      field: 'Sequence number',
      position: 'Positions 5–8',
      severity: 'error',
      message: `LLPIN sequence "${digits}" at positions 5–8 must be exactly 4 numeric digits (0–9).`,
    });
    segments.push({
      label: 'Sequence',
      position: '5–8',
      value: digits,
      decoded: 'Invalid (non-numeric)',
      status: 'invalid',
    });
  } else if (digits === '0000') {
    registrationNumber = digits;
    errors.push({
      code: 'LLPIN_IMPOSSIBLE_SEQUENCE',
      field: 'Sequence number',
      position: 'Positions 5–8',
      severity: 'error',
      message: 'LLPIN sequence "0000" at positions 5–8 is invalid. Sequential LLPIN numbers start at 0001 (e.g., AAA-0001).',
    });
    segments.push({
      label: 'Sequence',
      position: '5–8',
      value: digits,
      decoded: 'Invalid (all zeros)',
      status: 'invalid',
    });
  } else {
    registrationNumber = digits;
    segments.push({
      label: 'Sequence',
      position: '5–8',
      value: digits,
      decoded: `LLP Seq. #${digits}`,
      status: 'valid',
    });
  }

  void wasTrimmed;
  void wasCaseChanged;

  return buildLlpinResult(
    raw,
    trimmed,
    normalized,
    lineNumber,
    registrationNumber,
    errors,
    warnings,
    segments,
  );
}

function buildLlpinResult(
  raw: string,
  trimmed: string,
  normalized: string,
  lineNumber: number,
  registrationNumber: string | null,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  segments: IdentifierSegment[],
): ValidationResult {
  const wasTrimmed = raw !== trimmed;
  const wasCaseChanged = trimmed !== normalized;

  return {
    lineNumber,
    raw,
    trimmed,
    normalized,
    wasNormalized: wasTrimmed || wasCaseChanged,
    wasTrimmed,
    wasCaseChanged,
    kind: 'LLPIN',
    isValid: errors.length === 0,
    entityType: 'LLP',
    listingStatus: 'Not applicable',
    industryCode: null,
    stateCode: null,
    state: 'Not encoded',
    yearOfIncorporation: 'Not encoded',
    companyTypeCode: null,
    companyType: 'Not applicable',
    registrationNumber,
    errors,
    warnings,
    segments,
    isDuplicate: false,
    duplicateOfLine: null,
    occurrenceCount: 1,
  };
}
