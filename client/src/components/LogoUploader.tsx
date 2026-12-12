import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ImagePlus, Trash2, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface LogoUploaderProps {
  logoDataUrl: string | null;
  logoName: string | null;
  logoSizeRatio: number;
  logoPadding: boolean;
  onLogoChange: (dataUrl: string | null, fileName: string | null) => void;
  onLogoSizeRatioChange: (ratio: number) => void;
  onLogoPaddingChange: (enabled: boolean) => void;
}

const ACCEPTED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
]);

const MAX_LOGO_BYTES = 5 * 1024 * 1024; // 5 MB

export function LogoUploader({
  logoDataUrl,
  logoName,
  logoSizeRatio,
  logoPadding,
  onLogoChange,
  onLogoSizeRatioChange,
  onLogoPaddingChange,
}: LogoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File) => {
    if (!ACCEPTED_MIME_TYPES.has(file.type)) {
      toast.error("Format logo harus PNG, SVG, JPG, atau WebP.");
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      toast.error("Ukuran file logo maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.startsWith("data:image/")) {
        onLogoChange(reader.result, file.name);
        toast.success("Logo berhasil dipasang di tengah QR.");
      } else {
        toast.error("Gagal membaca file gambar.");
      }
    };
    reader.onerror = () => {
      toast.error("Terjadi kesalahan saat membaca file logo.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const logoPercent = Math.round(logoSizeRatio * 100);

  return (
    <section className="rounded-xl border border-[#E3DBD0] bg-white p-5 shadow-[0_1px_2px_rgba(35,23,16,0.04)]">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight text-[#231710]">
            Logo di Tengah QR
          </h2>
          <p className="text-[12.5px] text-[#6E5D51]">
            Opsional. Tetap aman dipindai berkat koreksi galat Level H (30%).
          </p>
        </div>
        {logoDataUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onLogoChange(null, null)}
            className="h-8 gap-1.5 px-2.5 text-[12px] text-[#6E5D51] hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus
          </Button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {!logoDataUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center transition-colors duration-150 ${
            isDragging
              ? "border-[#5C3820] bg-[#5C3820]/6"
              : "border-[#D6CCC0] bg-[#FAF8F4] hover:border-[#5C3820]/45 hover:bg-[#F3EEE6]"
          }`}
        >
          <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3DBD0] bg-white text-[#5C3820] shadow-2xs">
            <ImagePlus className="h-4 w-4" />
          </div>
          <p className="text-[13px] font-medium text-[#231710]">
            Klik atau seret file logo ke sini
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#6E5D51]">
            PNG, SVG, JPG, atau WebP (maks. 5 MB, diproses lokal di browser)
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E3DBD0] bg-[#FAF8F4] p-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E3DBD0] bg-white p-1.5">
                <img
                  src={logoDataUrl}
                  alt="Pratinjau logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#231710]">
                  {logoName || "Logo terpasang"}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  Aman dipindai (area logo dalam batas Level H)
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 shrink-0 border-[#D6CCC0] bg-white text-[12px] text-[#231710] hover:bg-[#F7F4EF]"
            >
              Ganti
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#231710]">Ukuran Logo</span>
                <span className="font-mono text-[11.5px] text-[#6E5D51]">
                  {logoPercent}%
                </span>
              </div>
              <Slider
                value={[logoPercent]}
                min={16}
                max={26}
                step={1}
                onValueChange={(vals) => {
                  const next = vals[0];
                  if (typeof next === "number") {
                    onLogoSizeRatioChange(next / 100);
                  }
                }}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#EFEAE2] bg-[#FAF8F4] px-3 py-2">
              <div className="pr-2">
                <p className="text-[12.5px] font-medium text-[#231710]">
                  Latar Putih Logo
                </p>
                <p className="text-[11px] text-[#6E5D51]">
                  Beri jarak bersih dari modul QR
                </p>
              </div>
              <Switch
                checked={logoPadding}
                onCheckedChange={onLogoPaddingChange}
                aria-label="Aktifkan latar putih di balik logo"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
