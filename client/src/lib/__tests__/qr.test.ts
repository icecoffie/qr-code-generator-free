import { describe, expect, it } from "vitest";
import { buildDownloadFilename, buildQrSvg } from "../qrEngine";
import { validateAndNormalizeUrl } from "../urlValidator";

describe("validateAndNormalizeUrl", () => {
  it("accepts standard https and http website links", () => {
    const res = validateAndNormalizeUrl("https://msync.web.id/docs?ref=qr");
    expect(res.valid).toBe(true);
    expect(res.normalizedUrl).toBe("https://msync.web.id/docs?ref=qr");
    expect(res.autoPrefixed).toBe(false);
  });

  it("normalizes shorthand domains by prefixing https://", () => {
    const res = validateAndNormalizeUrl("qr.msync.web.id");
    expect(res.valid).toBe(true);
    expect(res.normalizedUrl).toBe("https://qr.msync.web.id/");
    expect(res.autoPrefixed).toBe(true);
  });

  it("supports mailto:, tel:, and valid app deep links", () => {
    expect(validateAndNormalizeUrl("mailto:halo@msync.web.id").valid).toBe(true);
    expect(validateAndNormalizeUrl("tel:+6281234567890").valid).toBe(true);
    expect(validateAndNormalizeUrl("whatsapp://send?phone=6281234567890").valid).toBe(true);
  });

  it("rejects empty input, spaces, incomplete domains, and unsafe schemes", () => {
    expect(validateAndNormalizeUrl("   ").status).toBe("empty");
    expect(validateAndNormalizeUrl("https://msync.web.id/hello world").valid).toBe(false);
    expect(validateAndNormalizeUrl("https://localhostonly").valid).toBe(false);
    expect(validateAndNormalizeUrl("javascript:alert(1)").valid).toBe(false);
    expect(validateAndNormalizeUrl("data:text/html,<h1>x</h1>").valid).toBe(false);
  });
});

describe("buildQrSvg", () => {
  it("generates a valid static Level H SVG without frame or logo", () => {
    const { svg, geometry } = buildQrSvg({
      url: "https://msync.web.id",
      logoDataUrl: null,
      logoSizeRatio: 0.21,
      logoPadding: true,
      frameEnabled: false,
      frameStyle: "dark",
    });

    expect(svg).toContain("<svg ");
    expect(svg).toContain("<path d=");
    expect(svg).not.toContain("SCAN ME");
    expect(geometry.moduleCount).toBeGreaterThanOrEqual(21);
    expect(geometry.totalWidth).toBe(geometry.totalHeight);
  });

  it("includes SCAN ME frame and embedded logo when enabled", () => {
    const fakeLogo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB";
    const { svg, geometry } = buildQrSvg({
      url: "https://qr.msync.web.id",
      logoDataUrl: fakeLogo,
      logoSizeRatio: 0.22,
      logoPadding: true,
      frameEnabled: true,
      frameStyle: "dark",
    });

    expect(svg).toContain("SCAN ME");
    expect(svg).toContain(`href="${fakeLogo}"`);
    expect(geometry.totalHeight).toBeGreaterThan(geometry.totalWidth);
  });

  it("builds clean download filenames", () => {
    expect(buildDownloadFilename("https://www.msync.web.id/page", "png")).toBe(
      "qr-msync-web-id.png"
    );
    expect(buildDownloadFilename("https://qr.msync.web.id", "svg")).toBe(
      "qr-qr-msync-web-id.svg"
    );
  });
});
