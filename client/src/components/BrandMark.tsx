export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#231710] shadow-xs"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <rect
            x="3"
            y="3"
            width="7"
            height="7"
            rx="1.4"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <rect x="5.5" y="5.5" width="2" height="2" fill="#FFFFFF" />

          <rect
            x="14"
            y="3"
            width="7"
            height="7"
            rx="1.4"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <rect x="16.5" y="5.5" width="2" height="2" fill="#FFFFFF" />

          <rect
            x="3"
            y="14"
            width="7"
            height="7"
            rx="1.4"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <rect x="5.5" y="16.5" width="2" height="2" fill="#FFFFFF" />

          <rect x="14" y="14" width="7" height="7" rx="1.8" fill="#8B5A3C" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-2">
          <span className="text-[16px] font-bold tracking-tight text-[#231710]">
            msync <span className="text-[#6F4528]">QR</span>
          </span>
          <span className="hidden sm:inline-flex items-center rounded-md border border-[#E3DBD0] bg-[#F7F4EF] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#6E5D51]">
            qr.msync.web.id
          </span>
        </div>
        <span className="mt-0.5 text-[11.5px] text-[#6E5D51]">
          Generator QR Statis Permanen
        </span>
      </div>
    </div>
  );
}
