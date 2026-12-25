import {
  MCA_COMPANY_TYPES,
  MCA_STATE_CODES,
  MIN_INCORPORATION_YEAR,
  OPC_INTRODUCTION_YEAR,
  TELANGANA_FORMATION_YEAR,
} from './constants';
import type {
  IdentifierSegment,
  ListingStatus,
  ValidationIssue,
  ValidationResult,
} from './types';

const ASCII_DIGIT_RE = /^[0-9]+$/;
const ASCII_ALPHA_RE = /^[A-Z]+$/;
const ASCII_ALNUM_RE = /^[A-Z0-9]+$/;

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function validateCin(
  raw: string,
  trimmed: string,
  normalized: string,
  lineNumber: number,
  currentYear: number = getCurrentYear(),
): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const segments: IdentifierSegment[] = [];

  const wasTrimmed = raw !== trimmed;
  const wasCaseChanged = trimmed !== normalized;

  if (!ASCII_ALNUM_RE.test(normalized)) {
    const invalidChars = Array.from(new Set(normalized.replace(/[A-Z0-9]/g, '').split('')));
    const printable = invalidChars
      .map((ch) => {
        const code = ch.charCodeAt(0);
        if (ch === ' ') return 'space';
        if (code < 32 || code === 127) return `control(U+${code.toString(16).toUpperCase().padStart(4, '0')})`;
        if (code > 126) return `non-ASCII(U+${code.toString(16).toUpperCase().padStart(4, '0')})`;
        return `"${ch}"`;
      })
      .join(', ');

    errors.push({
      code: 'CIN_INVALID_CHARS',
      field: 'Format',
      severity: 'error',
      message: `CIN must contain only ASCII letters (A–Z) and digits (0–9). Found disallowed character(s): ${printable}.`,
    });
  }

  if (normalized.length !== 21) {
    errors.push({
      code: 'CIN_INVALID_LENGTH',
      field: 'Length',
      severity: 'error',
      message: `CIN must be exactly 21 characters long; received ${normalized.length} character${normalized.length === 1 ? '' : 's'}.`,
    });

    return {
      lineNumber,
      raw,
      trimmed,
      normalized,
      wasNormalized: wasTrimmed || wasCaseChanged,
      wasTrimmed,
      wasCaseChanged,
      kind: 'CIN',
      isValid: false,
      entityType: 'Company',
      listingStatus: 'Unknown',
      industryCode: null,
      stateCode: null,
      state: 'Unknown',
      yearOfIncorporation: 'Unknown',
      companyTypeCode: null,
      companyType: 'Unknown',
      registrationNumber: null,
      errors,
      warnings,
      segments,
      isDuplicate: false,
      duplicateOfLine: null,
      occurrenceCount: 1,
    };
  }

  // Extract 6 official CIN components
  const listingChar = normalized.slice(0, 1);
  const industryCodeRaw = normalized.slice(1, 6);
  const stateCodeRaw = normalized.slice(6, 8);
  const yearRaw = normalized.slice(8, 12);
  const companyTypeRaw = normalized.slice(12, 15);
  const regNumberRaw = normalized.slice(15, 21);

  // 1. Listing Status (Position 1)
  let listingStatus: ListingStatus = 'Unknown';
  if (listingChar === 'L') {
    listingStatus = 'Listed';
    segments.push({
      label: 'Listing Status',
      position: '1',
      value: listingChar,
      decoded: 'Listed',
      status: 'valid',
      note: 'Reflects listing status recorded in the CIN on MCA, not live stock-exchange trading status.',
    });
  } else if (listingChar === 'U') {
    listingStatus = 'Unlisted';
    segments.push({
      label: 'Listing Status',
      position: '1',
      value: listingChar,
      decoded: 'Unlisted',
      status: 'valid',
      note: 'Reflects unlisted status recorded in the CIN on MCA; verify current exchange status separately.',
    });
  } else {
    errors.push({
      code: 'CIN_INVALID_LISTING_STATUS',
      field: 'Listing status',
      position: 'Position 1',
      severity: 'error',
      message: `Invalid listing status "${listingChar}" at position 1. Must be "L" (Listed) or "U" (Unlisted).`,
    });
    segments.push({
      label: 'Listing Status',
      position: '1',
      value: listingChar,
      decoded: 'Invalid',
      status: 'invalid',
      note: 'Expected "L" or "U".',
    });
  }

  // 2. Industry / Economic Activity Code (Positions 2–6)
  let industryCode: string | null = null;
  if (!ASCII_DIGIT_RE.test(industryCodeRaw)) {
    errors.push({
      code: 'CIN_INVALID_INDUSTRY_CODE',
      field: 'Industry code',
      position: 'Positions 2–6',
      severity: 'error',
      message: `Industry (NIC) code "${industryCodeRaw}" at positions 2–6 must be exactly 5 numeric digits.`,
    });
    segments.push({
      label: 'Industry (NIC)',
      position: '2–6',
      value: industryCodeRaw,
      decoded: 'Invalid (non-numeric)',
      status: 'invalid',
    });
  } else if (industryCodeRaw === '00000') {
    industryCode = industryCodeRaw;
    errors.push({
      code: 'CIN_IMPOSSIBLE_INDUSTRY_CODE',
      field: 'Industry code',
      position: 'Positions 2–6',
      severity: 'error',
      message: 'Industry (NIC) code "00000" at positions 2–6 is not a valid economic activity classification.',
    });
    segments.push({
      label: 'Industry (NIC)',
      position: '2–6',
      value: industryCodeRaw,
      decoded: 'Invalid placeholder',
      status: 'invalid',
    });
  } else {
    industryCode = industryCodeRaw;
    segments.push({
      label: 'Industry (NIC)',
      position: '2–6',
      value: industryCodeRaw,
      decoded: `NIC ${industryCodeRaw}`,
      status: 'valid',
      note: '5-digit National Industrial Classification code. Specific description is not inferred because MCA CINs span multiple NIC revisions.',
    });
  }

  // 3. State / ROC Code (Positions 7–8)
  let stateCode: string | null = null;
  let state = 'Unknown';
  if (!ASCII_ALPHA_RE.test(stateCodeRaw)) {
    errors.push({
      code: 'CIN_INVALID_STATE_FORMAT',
      field: 'State code',
      position: 'Positions 7–8',
      severity: 'error',
      message: `State/ROC code "${stateCodeRaw}" at positions 7–8 must be 2 ASCII letters (A–Z).`,
    });
    segments.push({
      label: 'State / ROC',
      position: '7–8',
      value: stateCodeRaw,
      decoded: 'Invalid (non-alpha)',
      status: 'invalid',
    });
  } else {
    const stateInfo = MCA_STATE_CODES[stateCodeRaw];
    if (!stateInfo) {
      stateCode = stateCodeRaw;
      errors.push({
        code: 'CIN_UNKNOWN_STATE_CODE',
        field: 'State code',
        position: 'Positions 7–8',
        severity: 'error',
        message: `Unknown state/ROC code "${stateCodeRaw}" at positions 7–8. Not found in recognized MCA state, UT, or sub-ROC codes.`,
      });
      segments.push({
        label: 'State / ROC',
        position: '7–8',
        value: stateCodeRaw,
        decoded: 'Unknown code',
        status: 'invalid',
      });
    } else {
      stateCode = stateCodeRaw;
      state = `${stateInfo.name} (${stateInfo.code})`;
      const isNonStandard = stateInfo.status !== 'active';
      if (isNonStandard && stateInfo.note) {
        warnings.push({
          code: `CIN_STATE_${stateInfo.status.toUpperCase().replace('-', '_')}`,
          field: 'State code',
          position: 'Positions 7–8',
          severity: 'warning',
          message: `State code "${stateInfo.code}" (${stateInfo.name}): ${stateInfo.note}`,
        });
      }
      segments.push({
        label: 'State / ROC',
        position: '7–8',
        value: stateCodeRaw,
        decoded: stateInfo.name,
        status: isNonStandard ? 'warning' : 'valid',
        note: stateInfo.note,
      });
    }
  }

  // 4. Year of Incorporation (Positions 9–12)
  let yearOfIncorporation = 'Unknown';
  let parsedYear: number | null = null;
  if (!ASCII_DIGIT_RE.test(yearRaw)) {
    errors.push({
      code: 'CIN_INVALID_YEAR_FORMAT',
      field: 'Year of incorporation',
      position: 'Positions 9–12',
      severity: 'error',
      message: `Incorporation year "${yearRaw}" at positions 9–12 must be 4 numeric digits.`,
    });
    segments.push({
      label: 'Inc. Year',
      position: '9–12',
      value: yearRaw,
      decoded: 'Invalid (non-numeric)',
      status: 'invalid',
    });
  } else {
    const yearNum = Number.parseInt(yearRaw, 10);
    parsedYear = yearNum;
    if (yearNum < MIN_INCORPORATION_YEAR || yearNum > currentYear) {
      errors.push({
        code: 'CIN_IMPOSSIBLE_YEAR',
        field: 'Year of incorporation',
        position: 'Positions 9–12',
        severity: 'error',
        message: `Incorporation year "${yearRaw}" at positions 9–12 is out of plausible range (${MIN_INCORPORATION_YEAR}–${currentYear}). Indian corporate registration began with the Joint Stock Companies Act, 1850.`,
      });
      segments.push({
        label: 'Inc. Year',
        position: '9–12',
        value: yearRaw,
        decoded: 'Out of range',
        status: 'invalid',
      });
    } else {
      yearOfIncorporation = yearRaw;
      segments.push({
        label: 'Inc. Year',
        position: '9–12',
        value: yearRaw,
        decoded: yearRaw,
        status: 'valid',
      });
    }
  }

  // 5. Company Classification / Ownership Code (Positions 13–15)
  let companyTypeCode: string | null = null;
  let companyType = 'Unknown';
  if (!ASCII_ALPHA_RE.test(companyTypeRaw)) {
    errors.push({
      code: 'CIN_INVALID_COMPANY_TYPE_FORMAT',
      field: 'Company classification',
      position: 'Positions 13–15',
      severity: 'error',
      message: `Company classification "${companyTypeRaw}" at positions 13–15 must be 3 ASCII letters (A–Z).`,
    });
    segments.push({
      label: 'Company Type',
      position: '13–15',
      value: companyTypeRaw,
      decoded: 'Invalid (non-alpha)',
      status: 'invalid',
    });
  } else {
    const typeInfo = MCA_COMPANY_TYPES[companyTypeRaw];
    if (!typeInfo) {
      companyTypeCode = companyTypeRaw;
      errors.push({
        code: 'CIN_UNSUPPORTED_COMPANY_TYPE',
        field: 'Company classification',
        position: 'Positions 13–15',
        severity: 'error',
        message: `Unsupported or unrecognized company classification "${companyTypeRaw}" at positions 13–15.`,
      });
      segments.push({
        label: 'Company Type',
        position: '13–15',
        value: companyTypeRaw,
        decoded: 'Unsupported code',
        status: 'invalid',
      });
    } else {
      companyTypeCode = companyTypeRaw;
      companyType = `${typeInfo.label} (${typeInfo.code})`;
      const isLegacy = typeInfo.status === 'legacy';
      if (isLegacy && typeInfo.note) {
        warnings.push({
          code: 'CIN_LEGACY_COMPANY_TYPE',
          field: 'Company classification',
          position: 'Positions 13–15',
          severity: 'warning',
          message: `Classification "${typeInfo.code}": ${typeInfo.note}`,
        });
      }
      segments.push({
        label: 'Company Type',
        position: '13–15',
        value: companyTypeRaw,
        decoded: typeInfo.label,
        status: isLegacy ? 'warning' : 'valid',
        note: typeInfo.note ?? typeInfo.description,
      });
    }
  }

  // 6. Registration Number (Positions 16–21)
  let registrationNumber: string | null = null;
  if (!ASCII_DIGIT_RE.test(regNumberRaw)) {
    errors.push({
      code: 'CIN_INVALID_REG_NUMBER',
      field: 'Registration number',
      position: 'Positions 16–21',
      severity: 'error',
      message: `ROC registration number "${regNumberRaw}" at positions 16–21 must be exactly 6 numeric digits.`,
    });
    segments.push({
      label: 'Reg. Number',
      position: '16–21',
      value: regNumberRaw,
      decoded: 'Invalid (non-numeric)',
      status: 'invalid',
    });
  } else if (regNumberRaw === '000000') {
    registrationNumber = regNumberRaw;
    errors.push({
      code: 'CIN_IMPOSSIBLE_REG_NUMBER',
      field: 'Registration number',
      position: 'Positions 16–21',
      severity: 'error',
      message: 'ROC registration number "000000" at positions 16–21 is invalid. Sequential registration numbers start at 000001.',
    });
    segments.push({
      label: 'Reg. Number',
      position: '16–21',
      value: regNumberRaw,
      decoded: 'Invalid (all zeros)',
      status: 'invalid',
    });
  } else {
    registrationNumber = regNumberRaw;
    segments.push({
      label: 'Reg. Number',
      position: '16–21',
      value: regNumberRaw,
      decoded: `ROC Seq. #${regNumberRaw}`,
      status: 'valid',
    });
  }

  // Contextual historical cross-checks (informational warnings only — conversions & ROC shifts are possible)
  if (parsedYear !== null && parsedYear >= MIN_INCORPORATION_YEAR && parsedYear <= currentYear) {
    if (companyTypeCode === 'OPC' && parsedYear < OPC_INTRODUCTION_YEAR) {
      warnings.push({
        code: 'CIN_OPC_PRE_2014',
        field: 'Cross-check',
        severity: 'warning',
        message: `One Person Companies (OPC) were introduced in ${OPC_INTRODUCTION_YEAR} under the Companies Act, 2013. A year of ${parsedYear} is only plausible if an older private company later converted to an OPC.`,
      });
    }

    if ((stateCode === 'TS' || stateCode === 'TG') && parsedYear < TELANGANA_FORMATION_YEAR) {
      warnings.push({
        code: 'CIN_TELANGANA_PRE_2014',
        field: 'Cross-check',
        severity: 'warning',
        message: `Telangana was formed in ${TELANGANA_FORMATION_YEAR}. A year of ${parsedYear} with "${stateCode}" can occur when an older company shifted its registered office or migrated jurisdiction.`,
      });
    }
  }

  return {
    lineNumber,
    raw,
    trimmed,
    normalized,
    wasNormalized: wasTrimmed || wasCaseChanged,
    wasTrimmed,
    wasCaseChanged,
    kind: 'CIN',
    isValid: errors.length === 0,
    entityType: 'Company',
    listingStatus,
    industryCode,
    stateCode,
    state,
    yearOfIncorporation,
    companyTypeCode,
    companyType,
    registrationNumber,
    errors,
    warnings,
    segments,
    isDuplicate: false,
    duplicateOfLine: null,
    occurrenceCount: 1,
  };
}
