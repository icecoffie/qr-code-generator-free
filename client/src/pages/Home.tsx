import { BrandMark } from "@/components/BrandMark";
import { LogoUploader } from "@/components/LogoUploader";
import { QrPreviewStage } from "@/components/QrPreviewStage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { FrameStyle } from "@/lib/qrEngine";
import { validateAndNormalizeUrl } from "@/lib/urlValidator";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Frame,
  Link2,
  Lock,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const DEFAULT_URL = "https://msync.web.id";

export default function Home() {
  const [urlInput, setUrlInput] = useState<string>(DEFAULT_URL);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [logoSizeRatio, setLogoSizeRatio] = useState<number>(0.21);
  const [logoPadding, setLogoPadding] = useState<boolean>(true);
  const [frameEnabled, setFrameEnabled] = useState<boolean>(true);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>("dark");

  const validation = useMemo(
    () => validateAndNormalizeUrl(urlInput),
    [urlInput]
  );

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setUrlInput(text.trim());
        toast.success("Tautan ditempel dari clipboard.");
      } else {
        toast.info("Clipboard kosong.");
      }
    } catch {
      toast.error("Tidak dapat membaca clipboard. Tempel manual dengan Ctrl+V / Cmd+V.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F4EF] text-[#231710]">
      {/* Compact Header */}
      <header className="border-b border-[#E3DBD0] bg-white/90 backdrop-blur-xs">
        <div className="container flex h-16 items-center justify-between gap-4">
          <BrandMark />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DBD0] bg-[#FAF8F4] px-3 py-1 font-mono text-[11px] font-medium text-[#231710]">
            <Lock className="h-3 w-3 text-[#6F4528]" />
            <span>Gratis, Tanpa Expired</span>
          </div>
        </div>
      </header>

      {/* Main Split Workbench */}
      <main className="container flex-1 py-6 sm:py-8 lg:py-10">
        <div className="mb-6 max-w-2xl">
          <h1 className="text-[22px] font-extrabold tracking-tight text-[#231710] sm:text-[26px]">
            Buat QR Code Permanen dari Tautan Apapun
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#6E5D51]">
            Tautan disandikan langsung di browser tanpa server perantara atau shortlink, sehingga QR aktif selamanya dan siap cetak.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.28fr)_minmax(320px,0.92fr)] lg:gap-8">
          {/* Left Column: Controls Stack */}
          <div className="space-y-5">
            {/* 1. URL Input & Validation */}
            <section className="rounded-xl border border-[#E3DBD0] bg-white p-5 shadow-[0_1px_2px_rgba(35,23,16,0.04)]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <label
                  htmlFor="qr-url-input"
                  className="flex items-center gap-2 text-[14px] font-semibold tracking-tight text-[#231710]"
                >
                  <Link2 className="h-4 w-4 text-[#6F4528]" />
                  Tautan Tujuan
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handlePaste}
                  className="h-7 gap-1.5 px-2 text-[12px] text-[#6E5D51] hover:bg-[#F7F4EF] hover:text-[#231710]"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  Tempel
                </Button>
              </div>

              <div className="relative">
                <Input
                  id="qr-url-input"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://msync.web.id atau tautan valid lainnya..."
                  aria-invalid={validation.status === "invalid"}
                  className={`h-12 pr-10 font-mono text-[13.5px] transition-colors ${
                    validation.status === "invalid"
                      ? "border-red-400 bg-red-50/40 focus-visible:ring-red-500/30"
                      : validation.status === "valid"
                        ? "border-[#D6CCC0] bg-[#FAF8F4] focus-visible:border-[#5C3820] focus-visible:bg-white"
                        : "border-[#D6CCC0] bg-[#FAF8F4] focus-visible:bg-white"
                  }`}
                />
                {urlInput && (
                  <button
                    type="button"
                    onClick={() => setUrlInput("")}
                    aria-label="Hapus tautan"
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#6E5D51] transition-colors hover:bg-[#EFEAE2] hover:text-[#231710]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Validation Status Bar */}
              <div className="mt-3 min-h-[22px]">
                {validation.status === "valid" && (
                  <div className="flex flex-col gap-1 rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3 py-2 text-[12px] text-emerald-900">
                    <div className="flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        Tautan valid. Disandikan langsung tanpa masa kedaluwarsa
                        {validation.autoPrefixed ? " (otomatis + https://)" : ""}
                      </span>
                    </div>
                    <p className="truncate font-mono text-[11px] text-emerald-800/80">
                      {validation.normalizedUrl}
                    </p>
                  </div>
                )}

                {validation.status === "invalid" && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{validation.error}</span>
                  </div>
                )}

                {validation.status === "empty" && (
                  <p className="text-[12px] text-[#6E5D51]">
                    Mendukung website (<span className="font-mono">https://</span>), domain singkat, <span className="font-mono">mailto:</span>, <span className="font-mono">tel:</span>, dan tautan aplikasi valid.
                  </p>
                )}
              </div>
            </section>

            {/* 2. Frame "SCAN ME" Option */}
            <section className="rounded-xl border border-[#E3DBD0] bg-white p-5 shadow-[0_1px_2px_rgba(35,23,16,0.04)]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] text-[#5C3820]">
                    <Frame className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-semibold tracking-tight text-[#231710]">
                      Frame &ldquo;SCAN ME&rdquo;
                    </h2>
                    <p className="text-[12.5px] text-[#6E5D51]">
                      Tambahkan bingkai simpel bertuliskan <span className="font-mono font-medium text-[#231710]">SCAN ME</span> di bawah QR code.
                    </p>
                  </div>
                </div>

                <Switch
                  checked={frameEnabled}
                  onCheckedChange={setFrameEnabled}
                  aria-label="Aktifkan frame SCAN ME"
                />
              </div>

              {frameEnabled && (
                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#EFEAE2] pt-4">
                  <button
                    type="button"
                    onClick={() => setFrameStyle("dark")}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all duration-150 ${
                      frameStyle === "dark"
                        ? "border-[#231710] bg-[#231710] text-white shadow-2xs"
                        : "border-[#E3DBD0] bg-[#FAF8F4] text-[#231710] hover:border-[#5C3820]/45"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 shrink-0 rounded-sm border ${
                        frameStyle === "dark"
                          ? "border-white/40 bg-white"
                          : "border-[#231710] bg-[#231710]"
                      }`}
                    />
                    <div className="leading-tight">
                      <p className="text-[12.5px] font-semibold">Espresso Gelap</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          frameStyle === "dark" ? "text-white/75" : "text-[#6E5D51]"
                        }`}
                      >
                        Bingkai espresso, teks putih
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFrameStyle("minimal")}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all duration-150 ${
                      frameStyle === "minimal"
                        ? "border-[#231710] bg-[#231710] text-white shadow-2xs"
                        : "border-[#E3DBD0] bg-[#FAF8F4] text-[#231710] hover:border-[#5C3820]/45"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 shrink-0 rounded-sm border-2 ${
                        frameStyle === "minimal"
                          ? "border-white bg-transparent"
                          : "border-[#231710] bg-white"
                      }`}
                    />
                    <div className="leading-tight">
                      <p className="text-[12.5px] font-semibold">Minimalis Garis</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          frameStyle === "minimal" ? "text-white/75" : "text-[#6E5D51]"
                        }`}
                      >
                        Kartu putih, garis tegas
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </section>

            {/* 3. Optional Center Logo */}
            <LogoUploader
              logoDataUrl={logoDataUrl}
              logoName={logoName}
              logoSizeRatio={logoSizeRatio}
              logoPadding={logoPadding}
              onLogoChange={(dataUrl, name) => {
                setLogoDataUrl(dataUrl);
                setLogoName(name);
              }}
              onLogoSizeRatioChange={setLogoSizeRatio}
              onLogoPaddingChange={setLogoPadding}
            />
          </div>

          {/* Right Column: Sticky Live Preview & Export */}
          <QrPreviewStage
            validUrl={validation.valid ? validation.normalizedUrl : null}
            logoDataUrl={logoDataUrl}
            logoSizeRatio={logoSizeRatio}
            logoPadding={logoPadding}
            frameEnabled={frameEnabled}
            frameStyle={frameStyle}
          />
        </div>
      </main>

      {/* Minimalist Footer */}
      <footer className="border-t border-[#E3DBD0] bg-white/70">
        <div className="container flex flex-col items-center justify-between gap-2 py-4 text-[12px] text-[#6E5D51] sm:flex-row">
          <p className="font-mono text-[11.5px] text-[#231710]">
            qr.msync.web.id
          </p>
          <p>
            Diproses 100% di browser tanpa server pelacakan. QR statis aktif selamanya.
          </p>
        </div>
      </footer>
    </div>
  );
}
