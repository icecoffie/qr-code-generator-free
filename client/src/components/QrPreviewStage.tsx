import { Button } from "@/components/ui/button";
import {
  buildDownloadFilename,
  buildQrSvg,
  renderQrToPngBlob,
  type QrRenderOptions,
} from "@/lib/qrEngine";
import { Check, Copy, Download, FileCode2, QrCode } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface QrPreviewStageProps {
  validUrl: string | null;
  logoDataUrl: string | null;
  logoSizeRatio: number;
  logoPadding: boolean;
  frameEnabled: boolean;
  frameStyle: "dark" | "minimal";
}

export function QrPreviewStage({
  validUrl,
  logoDataUrl,
  logoSizeRatio,
  logoPadding,
  frameEnabled,
  frameStyle,
}: QrPreviewStageProps) {
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);

  const renderOptions: QrRenderOptions | null = useMemo(() => {
    if (!validUrl) return null;
    return {
      url: validUrl,
      logoDataUrl,
      logoSizeRatio,
      logoPadding,
      frameEnabled,
      frameStyle,
    };
  }, [validUrl, logoDataUrl, logoSizeRatio, logoPadding, frameEnabled, frameStyle]);

  const svgResult = useMemo(() => {
    if (!renderOptions) return null;
    try {
      return buildQrSvg(renderOptions);
    } catch {
      return null;
    }
  }, [renderOptions]);

  const handleDownloadPng = async () => {
    if (!renderOptions) return;
    setIsExportingPng(true);
    try {
      const blob = await renderQrToPngBlob(renderOptions, 1200);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = buildDownloadFilename(renderOptions.url, "png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      toast.success("QR Code PNG resolusi tinggi berhasil diunduh.");
    } catch {
      toast.error("Gagal membuat file PNG. Coba lagi.");
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!renderOptions || !svgResult) return;
    const blob = new Blob([svgResult.svg], { type: "image/svg+xml;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = buildDownloadFilename(renderOptions.url, "svg");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    toast.success("QR Code vektor SVG berhasil diunduh.");
  };

  const handleCopyImage = async () => {
    if (!renderOptions) return;
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof ClipboardItem === "undefined"
      ) {
        toast.error("Browser tidak mendukung salin gambar langsung. Gunakan Unduh PNG.");
        return;
      }
      const blob = await renderQrToPngBlob(renderOptions, 1200);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopiedImage(true);
      toast.success("Gambar QR berhasil disalin ke clipboard.");
      window.setTimeout(() => setCopiedImage(false), 2000);
    } catch {
      toast.error("Gagal menyalin gambar ke clipboard. Gunakan Unduh PNG.");
    }
  };

  return (
    <aside className="lg:sticky lg:top-6">
      <div className="overflow-hidden rounded-xl border border-[#E3DBD0] bg-white shadow-[0_2px_8px_rgba(35,23,16,0.05)]">
        {/* Top spec bar */}
        <div className="flex items-center justify-between border-b border-[#EFEAE2] bg-[#FAF8F4] px-4 py-2.5">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#6E5D51]">
            Pratinjau Langsung
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#231710]">
            <span
              className={`h-2 w-2 rounded-full ${
                svgResult ? "bg-emerald-600" : "bg-[#CFC5B8]"
              }`}
            />
            {svgResult
              ? `Versi ${svgResult.geometry.version} (${svgResult.geometry.moduleCount}×${svgResult.geometry.moduleCount})`
              : "Menunggu tautan"}
          </span>
        </div>

        {/* Drafting grid canvas stage */}
        <div className="drafting-grid flex min-h-[340px] items-center justify-center p-6 sm:min-h-[380px] sm:p-8">
          {svgResult ? (
            <div
              className="w-full max-w-[290px] transition-all duration-150 ease-out"
              aria-label="Pratinjau QR Code"
            >
              <div
                className={`overflow-hidden transition-all duration-150 ${
                  frameEnabled
                    ? "rounded-[20px] shadow-[0_14px_34px_rgba(35,23,16,0.16)]"
                    : "rounded-xl border border-[#E3DBD0] bg-white shadow-[0_10px_28px_rgba(35,23,16,0.09)]"
                } [&>svg]:block [&>svg]:h-auto [&>svg]:w-full`}
                dangerouslySetInnerHTML={{ __html: svgResult.svg }}
              />
            </div>
          ) : (
            <div className="flex max-w-[240px] flex-col items-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl border border-[#D6CCC0] bg-white text-[#A69588] shadow-xs">
                <QrCode className="h-7 w-7" />
              </div>
              <p className="text-[13.5px] font-semibold text-[#231710]">
                QR Code Siap Dibuat
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#6E5D51]">
                Masukkan tautan website yang valid di sebelah kiri untuk menampilkan QR statis permanen.
              </p>
            </div>
          )}
        </div>

        {/* Action & Metadata footer */}
        <div className="space-y-3 border-t border-[#EFEAE2] bg-white p-4 sm:p-5">
          <Button
            type="button"
            disabled={!svgResult || isExportingPng}
            onClick={handleDownloadPng}
            className="h-11 w-full gap-2 rounded-lg bg-[#5C3820] text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#472A17] disabled:bg-[#E3DBD0] disabled:text-[#8E7D70]"
          >
            <Download className="h-4 w-4" />
            {isExportingPng ? "Memproses PNG..." : "Unduh PNG (1200px)"}
          </Button>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={!svgResult}
              onClick={handleDownloadSvg}
              className="h-10 gap-1.5 rounded-lg border-[#D6CCC0] bg-white text-[13px] font-medium text-[#231710] hover:bg-[#F7F4EF]"
            >
              <FileCode2 className="h-4 w-4 text-[#6E5D51]" />
              Unduh SVG
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={!svgResult}
              onClick={handleCopyImage}
              className="h-10 gap-1.5 rounded-lg border-[#D6CCC0] bg-white text-[13px] font-medium text-[#231710] hover:bg-[#F7F4EF]"
            >
              {copiedImage ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#6E5D51]" />
                  Salin Gambar
                </>
              )}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-[#6E5D51]">
            <span>ISO/IEC 18004 (Level H)</span>
            <span className="text-[#231710]">100% Statis, Tanpa Expired</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
