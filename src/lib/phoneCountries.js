export const DEFAULT_PHONE_COUNTRY = "IN";

export const PHONE_COUNTRIES = [
  {
    iso: "IN",
    name: "India",
    dialCode: "91",
    minDigits: 10,
    maxDigits: 10,
    regex: /^[6-9]\d{9}$/,
    leadRegex: /^[6-9]/,
    placeholder: "98765 43210",
    hint: "10 digits starting with 6–9",
    warning: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
  },
  {
    iso: "AE",
    name: "United Arab Emirates",
    dialCode: "971",
    minDigits: 9,
    maxDigits: 9,
    regex: /^5\d{8}$/,
    leadRegex: /^5/,
    placeholder: "50 123 4567",
    hint: "9 digits starting with 5",
    warning: "Enter a valid 9-digit UAE mobile number starting with 5.",
  },
  {
    iso: "US",
    name: "United States",
    dialCode: "1",
    minDigits: 10,
    maxDigits: 10,
    regex: /^[2-9]\d{9}$/,
    leadRegex: /^[2-9]/,
    placeholder: "415 555 0199",
    hint: "10 digits (area code 2–9)",
    warning: "Enter a valid 10-digit US number (cannot start with 0 or 1).",
  },
  {
    iso: "CA",
    name: "Canada",
    dialCode: "1",
    minDigits: 10,
    maxDigits: 10,
    regex: /^[2-9]\d{9}$/,
    leadRegex: /^[2-9]/,
    placeholder: "416 555 0199",
    hint: "10 digits (area code 2–9)",
    warning: "Enter a valid 10-digit Canadian number (cannot start with 0 or 1).",
  },
  {
    iso: "GB",
    name: "United Kingdom",
    dialCode: "44",
    minDigits: 10,
    maxDigits: 10,
    regex: /^7\d{9}$/,
    leadRegex: /^7/,
    placeholder: "7700 900123",
    hint: "10 digits starting with 7",
    warning: "Enter a valid 10-digit UK mobile number starting with 7 (without leading 0).",
  },
  {
    iso: "SA",
    name: "Saudi Arabia",
    dialCode: "966",
    minDigits: 9,
    maxDigits: 9,
    regex: /^5\d{8}$/,
    leadRegex: /^5/,
    placeholder: "50 123 4567",
    hint: "9 digits starting with 5",
    warning: "Enter a valid 9-digit Saudi Arabia mobile number starting with 5.",
  },
  {
    iso: "SG",
    name: "Singapore",
    dialCode: "65",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[3689]\d{7}$/,
    leadRegex: /^[3689]/,
    placeholder: "8123 4567",
    hint: "8 digits starting with 3, 6, 8, or 9",
    warning: "Enter a valid 8-digit Singapore number starting with 3, 6, 8, or 9.",
  },
  {
    iso: "AU",
    name: "Australia",
    dialCode: "61",
    minDigits: 9,
    maxDigits: 9,
    regex: /^4\d{8}$/,
    leadRegex: /^4/,
    placeholder: "412 345 678",
    hint: "9 digits starting with 4",
    warning: "Enter a valid 9-digit Australian mobile number starting with 4 (without leading 0).",
  },
  {
    iso: "QA",
    name: "Qatar",
    dialCode: "974",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[3567]\d{7}$/,
    placeholder: "5512 3456",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Qatar mobile number.",
  },
  {
    iso: "KW",
    name: "Kuwait",
    dialCode: "965",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[569]\d{7}$/,
    placeholder: "5012 3456",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Kuwait mobile number.",
  },
  {
    iso: "OM",
    name: "Oman",
    dialCode: "968",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[79]\d{7}$/,
    placeholder: "9212 3456",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Oman mobile number.",
  },
  {
    iso: "BH",
    name: "Bahrain",
    dialCode: "973",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[36]\d{7}$/,
    placeholder: "3612 3456",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Bahrain mobile number.",
  },
  {
    iso: "DE",
    name: "Germany",
    dialCode: "49",
    minDigits: 10,
    maxDigits: 11,
    regex: /^1[567]\d{8,9}$/,
    placeholder: "151 23456789",
    hint: "10–11 digits (without leading 0)",
    warning: "Enter a valid 10 to 11-digit German mobile number (without leading 0).",
  },
  {
    iso: "FR",
    name: "France",
    dialCode: "33",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[67]\d{8}$/,
    placeholder: "6 12 34 56 78",
    hint: "9 digits starting with 6 or 7",
    warning: "Enter a valid 9-digit French mobile number (without leading 0).",
  },
  {
    iso: "NP",
    name: "Nepal",
    dialCode: "977",
    minDigits: 10,
    maxDigits: 10,
    regex: /^9\d{9}$/,
    leadRegex: /^9/,
    placeholder: "98412 34567",
    hint: "10 digits starting with 9",
    warning: "Enter a valid 10-digit Nepal mobile number starting with 9.",
  },
  {
    iso: "BD",
    name: "Bangladesh",
    dialCode: "880",
    minDigits: 10,
    maxDigits: 10,
    regex: /^1\d{9}$/,
    leadRegex: /^1/,
    placeholder: "1712 345678",
    hint: "10 digits starting with 1",
    warning: "Enter a valid 10-digit Bangladesh mobile number starting with 1 (without leading 0).",
  },
  {
    iso: "LK",
    name: "Sri Lanka",
    dialCode: "94",
    minDigits: 9,
    maxDigits: 9,
    regex: /^7\d{8}$/,
    leadRegex: /^7/,
    placeholder: "71 234 5678",
    hint: "9 digits starting with 7",
    warning: "Enter a valid 9-digit Sri Lanka mobile number starting with 7.",
  },
  {
    iso: "MY",
    name: "Malaysia",
    dialCode: "60",
    minDigits: 9,
    maxDigits: 10,
    regex: /^1\d{8,9}$/,
    leadRegex: /^1/,
    placeholder: "12 345 6789",
    hint: "9–10 digits starting with 1",
    warning: "Enter a valid 9 to 10-digit Malaysia mobile number starting with 1 (without leading 0).",
  },
  {
    iso: "ID",
    name: "Indonesia",
    dialCode: "62",
    minDigits: 9,
    maxDigits: 12,
    regex: /^8\d{8,11}$/,
    leadRegex: /^8/,
    placeholder: "812 3456 7890",
    hint: "9–12 digits starting with 8",
    warning: "Enter a valid 9 to 12-digit Indonesia mobile number starting with 8.",
  },
  {
    iso: "TH",
    name: "Thailand",
    dialCode: "66",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[689]\d{8}$/,
    placeholder: "81 234 5678",
    hint: "9 digits (without leading 0)",
    warning: "Enter a valid 9-digit Thailand mobile number (without leading 0).",
  },
  {
    iso: "PH",
    name: "Philippines",
    dialCode: "63",
    minDigits: 10,
    maxDigits: 10,
    regex: /^9\d{9}$/,
    leadRegex: /^9/,
    placeholder: "917 123 4567",
    hint: "10 digits starting with 9",
    warning: "Enter a valid 10-digit Philippines mobile number starting with 9.",
  },
  {
    iso: "VN",
    name: "Vietnam",
    dialCode: "84",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[35789]\d{8}$/,
    placeholder: "91 234 56 78",
    hint: "9 digits (without leading 0)",
    warning: "Enter a valid 9-digit Vietnam mobile number (without leading 0).",
  },
  {
    iso: "JP",
    name: "Japan",
    dialCode: "81",
    minDigits: 10,
    maxDigits: 10,
    regex: /^[789]0\d{8}$/,
    placeholder: "90 1234 5678",
    hint: "10 digits (without leading 0)",
    warning: "Enter a valid 10-digit Japan mobile number (e.g., 90/80/70...).",
  },
  {
    iso: "KR",
    name: "South Korea",
    dialCode: "82",
    minDigits: 9,
    maxDigits: 10,
    regex: /^1\d{8,9}$/,
    leadRegex: /^1/,
    placeholder: "10 1234 5678",
    hint: "9–10 digits starting with 1",
    warning: "Enter a valid 9 to 10-digit South Korea mobile number (without leading 0).",
  },
  {
    iso: "CN",
    name: "China",
    dialCode: "86",
    minDigits: 11,
    maxDigits: 11,
    regex: /^1[3-9]\d{9}$/,
    leadRegex: /^1/,
    placeholder: "138 0013 8000",
    hint: "11 digits starting with 1",
    warning: "Enter a valid 11-digit China mobile number starting with 1.",
  },
  {
    iso: "HK",
    name: "Hong Kong",
    dialCode: "852",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[456789]\d{7}$/,
    placeholder: "5123 4567",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Hong Kong number.",
  },
  {
    iso: "NZ",
    name: "New Zealand",
    dialCode: "64",
    minDigits: 8,
    maxDigits: 10,
    regex: /^2\d{7,9}$/,
    leadRegex: /^2/,
    placeholder: "21 123 4567",
    hint: "8–10 digits starting with 2",
    warning: "Enter a valid 8 to 10-digit New Zealand mobile number starting with 2.",
  },
  {
    iso: "NL",
    name: "Netherlands",
    dialCode: "31",
    minDigits: 9,
    maxDigits: 9,
    regex: /^6\d{8}$/,
    leadRegex: /^6/,
    placeholder: "6 12345678",
    hint: "9 digits starting with 6",
    warning: "Enter a valid 9-digit Netherlands mobile number starting with 6.",
  },
  {
    iso: "CH",
    name: "Switzerland",
    dialCode: "41",
    minDigits: 9,
    maxDigits: 9,
    regex: /^7[5-9]\d{7}$/,
    placeholder: "78 123 45 67",
    hint: "9 digits starting with 7",
    warning: "Enter a valid 9-digit Switzerland mobile number (without leading 0).",
  },
  {
    iso: "IT",
    name: "Italy",
    dialCode: "39",
    minDigits: 9,
    maxDigits: 10,
    regex: /^3\d{8,9}$/,
    leadRegex: /^3/,
    placeholder: "312 345 6789",
    hint: "9–10 digits starting with 3",
    warning: "Enter a valid 9 to 10-digit Italy mobile number starting with 3.",
  },
  {
    iso: "ES",
    name: "Spain",
    dialCode: "34",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[67]\d{8}$/,
    placeholder: "612 34 56 78",
    hint: "9 digits starting with 6 or 7",
    warning: "Enter a valid 9-digit Spain mobile number starting with 6 or 7.",
  },
  {
    iso: "PT",
    name: "Portugal",
    dialCode: "351",
    minDigits: 9,
    maxDigits: 9,
    regex: /^9\d{8}$/,
    placeholder: "912 345 678",
    hint: "9 digits starting with 9",
    warning: "Enter a valid 9-digit Portugal mobile number starting with 9.",
  },
  {
    iso: "IE",
    name: "Ireland",
    dialCode: "353",
    minDigits: 9,
    maxDigits: 9,
    regex: /^8\d{8}$/,
    placeholder: "85 123 4567",
    hint: "9 digits starting with 8",
    warning: "Enter a valid 9-digit Ireland mobile number starting with 8 (without leading 0).",
  },
  {
    iso: "SE",
    name: "Sweden",
    dialCode: "46",
    minDigits: 9,
    maxDigits: 9,
    regex: /^7\d{8}$/,
    placeholder: "70 123 45 67",
    hint: "9 digits starting with 7",
    warning: "Enter a valid 9-digit Sweden mobile number starting with 7.",
  },
  {
    iso: "NO",
    name: "Norway",
    dialCode: "47",
    minDigits: 8,
    maxDigits: 8,
    regex: /^[49]\d{7}$/,
    placeholder: "412 34 567",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Norway mobile number.",
  },
  {
    iso: "DK",
    name: "Denmark",
    dialCode: "45",
    minDigits: 8,
    maxDigits: 8,
    placeholder: "20 12 34 56",
    hint: "8 digits",
    warning: "Enter a valid 8-digit Denmark mobile number.",
  },
  {
    iso: "PL",
    name: "Poland",
    dialCode: "48",
    minDigits: 9,
    maxDigits: 9,
    placeholder: "512 345 678",
    hint: "9 digits",
    warning: "Enter a valid 9-digit Poland mobile number.",
  },
  {
    iso: "TR",
    name: "Turkey",
    dialCode: "90",
    minDigits: 10,
    maxDigits: 10,
    regex: /^5\d{9}$/,
    leadRegex: /^5/,
    placeholder: "501 234 56 78",
    hint: "10 digits starting with 5",
    warning: "Enter a valid 10-digit Turkey mobile number starting with 5.",
  },
  {
    iso: "RU",
    name: "Russia",
    dialCode: "7",
    minDigits: 10,
    maxDigits: 10,
    regex: /^9\d{9}$/,
    placeholder: "912 345 67 89",
    hint: "10 digits",
    warning: "Enter a valid 10-digit Russia mobile number.",
  },
  {
    iso: "ZA",
    name: "South Africa",
    dialCode: "27",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[678]\d{8}$/,
    placeholder: "71 123 4567",
    hint: "9 digits (without leading 0)",
    warning: "Enter a valid 9-digit South Africa mobile number (without leading 0).",
  },
  {
    iso: "NG",
    name: "Nigeria",
    dialCode: "234",
    minDigits: 10,
    maxDigits: 10,
    regex: /^[789]\d{9}$/,
    placeholder: "802 123 4567",
    hint: "10 digits (without leading 0)",
    warning: "Enter a valid 10-digit Nigeria mobile number (without leading 0).",
  },
  {
    iso: "KE",
    name: "Kenya",
    dialCode: "254",
    minDigits: 9,
    maxDigits: 9,
    regex: /^[17]\d{8}$/,
    placeholder: "712 345678",
    hint: "9 digits (without leading 0)",
    warning: "Enter a valid 9-digit Kenya mobile number (without leading 0).",
  },
  {
    iso: "EG",
    name: "Egypt",
    dialCode: "20",
    minDigits: 10,
    maxDigits: 10,
    regex: /^1\d{9}$/,
    placeholder: "100 123 4567",
    hint: "10 digits starting with 1",
    warning: "Enter a valid 10-digit Egypt mobile number starting with 1.",
  },
  {
    iso: "IL",
    name: "Israel",
    dialCode: "972",
    minDigits: 9,
    maxDigits: 9,
    regex: /^5\d{8}$/,
    placeholder: "50 123 4567",
    hint: "9 digits starting with 5",
    warning: "Enter a valid 9-digit Israel mobile number starting with 5.",
  },
  {
    iso: "BR",
    name: "Brazil",
    dialCode: "55",
    minDigits: 10,
    maxDigits: 11,
    placeholder: "11 91234 5678",
    hint: "10–11 digits",
    warning: "Enter a valid 10 to 11-digit Brazil mobile number.",
  },
  {
    iso: "MX",
    name: "Mexico",
    dialCode: "52",
    minDigits: 10,
    maxDigits: 10,
    placeholder: "55 1234 5678",
    hint: "10 digits",
    warning: "Enter a valid 10-digit Mexico mobile number.",
  },
  {
    iso: "INTL",
    name: "Other Country (Intl)",
    dialCode: "",
    minDigits: 7,
    maxDigits: 15,
    placeholder: "Code + Number (e.g. 43660123456)",
    hint: "7–15 digits including country code",
    warning: "Enter 7 to 15 digits including your country code (without +).",
  },
];

export function getPhoneCountry(iso = DEFAULT_PHONE_COUNTRY) {
  const code = typeof iso === "string" ? iso.toUpperCase().trim() : DEFAULT_PHONE_COUNTRY;
  return PHONE_COUNTRIES.find((c) => c.iso === code) || PHONE_COUNTRIES[0];
}

export function getDigitsOnly(value) {
  return typeof value === "string" ? value.replace(/\D/g, "") : "";
}

export function formatLengthRange(country) {
  if (!country) return "digits";
  return country.minDigits === country.maxDigits
    ? `${country.maxDigits} digits`
    : `${country.minDigits}–${country.maxDigits} digits`;
}

/**
 * Validates national number digits against a selected country and returns
 * a normalized DB value:
 * - India (IN): 10-digit national format (matches existing User.phone records)
 * - Other specific countries: E.164 `+<dialCode><digits>`
 * - INTL (Other Country): E.164 `+<digits>`
 */
export function validateCountryPhone(rawValue, countryIso = DEFAULT_PHONE_COUNTRY) {
  const country = getPhoneCountry(countryIso);
  let digits = getDigitsOnly(rawValue);

  if (!digits) {
    return {
      valid: false,
      digits: "",
      normalized: null,
      country,
      error: "Please enter your mobile number.",
    };
  }

  // Strip country dial code if pasted with full prefix (e.g., 919876543210 for India)
  if (
    country.dialCode &&
    digits.startsWith(country.dialCode) &&
    digits.length - country.dialCode.length >= country.minDigits &&
    digits.length - country.dialCode.length <= country.maxDigits
  ) {
    digits = digits.slice(country.dialCode.length);
  }

  // Strip leading trunk 0 when user types national zero (except Singapore/Italy/INTL where 0 isn't trunk)
  if (
    country.iso !== "INTL" &&
    country.iso !== "IT" &&
    digits.startsWith("0") &&
    digits.length - 1 >= country.minDigits
  ) {
    digits = digits.slice(1);
  }

  if (digits.length < country.minDigits) {
    return {
      valid: false,
      digits,
      normalized: null,
      country,
      error: `${country.name} requires ${formatLengthRange(country)} (${digits.length}/${country.maxDigits} entered).`,
    };
  }

  if (digits.length > country.maxDigits) {
    return {
      valid: false,
      digits,
      normalized: null,
      country,
      error: `${country.name} allows a maximum of ${country.maxDigits} digits.`,
    };
  }

  if (country.regex && !country.regex.test(digits)) {
    return {
      valid: false,
      digits,
      normalized: null,
      country,
      error: country.warning,
    };
  }

  const normalized =
    country.iso === "IN"
      ? digits
      : country.dialCode
      ? `+${country.dialCode}${digits}`
      : `+${digits}`;

  return {
    valid: true,
    digits,
    normalized,
    country,
    error: "",
  };
}

/**
 * Live warning while typing before hitting submit (e.g., invalid leading digit for country).
 */
export function getLivePhoneWarning(rawDigits, countryIso = DEFAULT_PHONE_COUNTRY) {
  const country = getPhoneCountry(countryIso);
  const digits = getDigitsOnly(rawDigits);
  if (!digits) return "";
  if (country.iso !== "INTL" && digits.startsWith("0")) {
    return `For ${country.name} (+${country.dialCode}), enter the number without a leading 0.`;
  }
  if (country.leadRegex && !country.leadRegex.test(digits[0])) {
    return country.warning;
  }
  return "";
}

/**
 * Normalizes any submitted phone string (with optional countryIso) for backend storage.
 * Supports:
 * 1) Country-aware validation when countryIso is provided
 * 2) Direct 10-digit Indian strings (`^[6-9]\d{9}$`)
 * 3) Direct E.164 international strings (`+...`, 7 to 15 digits)
 */
export function normalizeAnyPhone(value, countryIso) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (countryIso) {
    const res = validateCountryPhone(trimmed, countryIso);
    return res.valid ? res.normalized : null;
  }

  const digits = getDigitsOnly(trimmed);

  // Explicit E.164 string starting with +
  if (trimmed.startsWith("+")) {
    if (digits.length < 7 || digits.length > 15) return null;
    if (digits.startsWith("91") && digits.length === 12) {
      const national = digits.slice(2);
      return /^[6-9]\d{9}$/.test(national) ? national : null;
    }
    return `+${digits}`;
  }

  // Backward-compatible 10-digit Indian mobile
  if (/^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }

  // 12-digit 91xxxxxxxxxx
  if (digits.startsWith("91") && digits.length === 12 && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }

  return null;
}

/**
 * Builds candidate DB values for login lookup so both legacy 10-digit IN numbers
 * and E.164 international numbers match cleanly.
 */
export function buildLoginPhoneCandidates(rawValue, countryIso) {
  if (typeof rawValue !== "string") return [];
  const trimmed = rawValue.trim();
  if (!trimmed) return [];

  const candidates = new Set();

  if (countryIso) {
    const res = validateCountryPhone(trimmed, countryIso);
    if (res.valid && res.normalized) {
      candidates.add(res.normalized);
      if (res.country.iso === "IN") {
        candidates.add(`+91${res.normalized}`);
      } else if (res.country.dialCode) {
        candidates.add(res.digits);
        candidates.add(`+${res.country.dialCode}${res.digits}`);
      }
      return [...candidates];
    }
  }

  const normalized = normalizeAnyPhone(trimmed);
  if (normalized) {
    candidates.add(normalized);
    if (/^[6-9]\d{9}$/.test(normalized)) {
      candidates.add(`+91${normalized}`);
    } else if (normalized.startsWith("+")) {
      const digits = normalized.slice(1);
      // Also match country national digits if known dialCode matches
      for (const c of PHONE_COUNTRIES) {
        if (c.dialCode && digits.startsWith(c.dialCode)) {
          const nat = digits.slice(c.dialCode.length);
          if (nat.length >= c.minDigits && nat.length <= c.maxDigits) {
            candidates.add(nat);
          }
        }
      }
    }
  }

  return [...candidates];
}
