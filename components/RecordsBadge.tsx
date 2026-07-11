export default function RecordsBadge() {
  return (
    <div className="inline-flex items-center gap-[7px] rounded bg-[#1e3a5f] px-[15px] py-[6px] whitespace-nowrap">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path d="M12 3L2 8l10 5 10-5-10-5z" stroke="#e8edf3" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" stroke="#e8edf3" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      <span className="text-[11px] font-bold tracking-[0.05em] text-[#e8edf3] uppercase whitespace-nowrap">
        Office of Academic Records
      </span>
    </div>
  );
}
