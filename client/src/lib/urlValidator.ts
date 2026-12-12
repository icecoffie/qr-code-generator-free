export type UrlValidationResult =
  | {
      valid: false;
      status: "empty" | "invalid";
      error: string | null;
      normalizedUrl: null;
      autoPrefixed: false;
      scheme: null;
    }
  | {
      valid: true;
      status: "valid";
      error: null;
      normalizedUrl: string;
      autoPrefixed: boolean;
      scheme: string;
    };

const BLOCKED_SCHEMES = new Set([
  "javascript:",
  "data:",
  "vbscript:",
  "file:",
  "blob:",
  "about:",
]);

const MAX_QR_URL_BYTES = 1200;

function isValidIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}

function isValidDomain(host: string): boolean {
  if (!host || host.length > 253) return false;
  if (host.startsWith(".") || host.endsWith(".") || host.includes("..")) {
    return false;
  }
  const labels = host.split(".");
  if (labels.length < 2) return false;

  const tld = labels[labels.length - 1];
  // TLD must be at least 2 alphabetic characters or punycode xn--
  if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i.test(tld)) {
    return false;
  }

  return labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
  );
}

function hasExplicitScheme(input: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(input);
}

/**
 * Validates and normalizes any user-entered link so the resulting static QR code
 * is guaranteed to hold a valid, scannable URI with no redirects or expiration.
 */
export function validateAndNormalizeUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      valid: false,
      status: "empty",
      error: null,
      normalizedUrl: null,
      autoPrefixed: false,
      scheme: null,
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      status: "invalid",
      error: "Tautan tidak boleh mengandung spasi. Gunakan %20 jika diperlukan.",
      normalizedUrl: null,
      autoPrefixed: false,
      scheme: null,
    };
  }

  const byteLength = new TextEncoder().encode(trimmed).length;
  if (byteLength > MAX_QR_URL_BYTES) {
    return {
      valid: false,
      status: "invalid",
      error: `Tautan terlalu panjang (${byteLength} byte). Maksimal ${MAX_QR_URL_BYTES} byte agar QR Level H tetap mudah dipindai.`,
      normalizedUrl: null,
      autoPrefixed: false,
      scheme: null,
    };
  }

  // Handle explicit scheme vs shorthand domain
  let candidate = trimmed;
  let autoPrefixed = false;

  if (!hasExplicitScheme(trimmed)) {
    candidate = `https://${trimmed}`;
    autoPrefixed = true;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      status: "invalid",
      error: "Format tautan tidak valid. Contoh: https://msync.web.id",
      normalizedUrl: null,
      autoPrefixed: false,
      scheme: null,
    };
  }

  const protocol = parsed.protocol.toLowerCase();

  if (BLOCKED_SCHEMES.has(protocol)) {
    return {
      valid: false,
      status: "invalid",
      error: `Skema "${protocol}" tidak diperbolehkan demi keamanan pemindai.`,
      normalizedUrl: null,
      autoPrefixed: false,
      scheme: null,
    };
  }

  // Validate http / https strictly
  if (protocol === "http:" || protocol === "https:") {
    const hostname = parsed.hostname;
    const isIpv6 = hostname.startsWith("[") && hostname.endsWith("]");
    if (!isValidDomain(hostname) && !isValidIpv4(hostname) && !isIpv6) {
      return {
        valid: false,
        status: "invalid",
        error: "Nama domain belum lengkap atau tidak valid. Contoh: https://msync.web.id",
        normalizedUrl: null,
        autoPrefixed: false,
        scheme: null,
      };
    }

    return {
      valid: true,
      status: "valid",
      error: null,
      normalizedUrl: parsed.href,
      autoPrefixed,
      scheme: protocol.replace(":", ""),
    };
  }

  // Validate mailto:
  if (protocol === "mailto:") {
    const emailPart = parsed.pathname.split("?")[0];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailPart)) {
      return {
        valid: false,
        status: "invalid",
        error: "Format alamat email mailto: tidak valid. Contoh: mailto:halo@msync.web.id",
        normalizedUrl: null,
        autoPrefixed: false,
        scheme: null,
      };
    }
    return {
      valid: true,
      status: "valid",
      error: null,
      normalizedUrl: parsed.href,
      autoPrefixed: false,
      scheme: "mailto",
    };
  }

  // Validate tel:
  if (protocol === "tel:") {
    const phonePart = parsed.pathname;
    if (!/^\+?[0-9().-]{5,24}$/.test(phonePart)) {
      return {
        valid: false,
        status: "invalid",
        error: "Format nomor telepon tel: tidak valid. Contoh: tel:+6281234567890",
        normalizedUrl: null,
        autoPrefixed: false,
        scheme: null,
      };
    }
    return {
      valid: true,
      status: "valid",
      error: null,
      normalizedUrl: parsed.href,
      autoPrefixed: false,
      scheme: "tel",
    };
  }

  // Allow other valid deep-link URI schemes (e.g., whatsapp://, tg://, spotify://)
  if (candidate.includes("://") && parsed.hostname.length >= 2) {
    return {
      valid: true,
      status: "valid",
      error: null,
      normalizedUrl: parsed.href,
      autoPrefixed: false,
      scheme: protocol.replace(":", ""),
    };
  }

  return {
    valid: false,
    status: "invalid",
    error: "Format tautan belum dikenali. Gunakan tautan lengkap seperti https://msync.web.id",
    normalizedUrl: null,
    autoPrefixed: false,
    scheme: null,
  };
}
