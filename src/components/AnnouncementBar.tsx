interface AnnouncementBarProps {
  message: string;
}

export function AnnouncementBar({ message }: AnnouncementBarProps) {
  return (
    <div
      role="region"
      aria-label="Store announcement"
      className="w-full bg-[#F5EEE6] border-b border-[#E6DCD1] px-4 py-2 text-center"
    >
      <p className="text-[11px] sm:text-xs font-semibold tracking-[0.06em] sm:tracking-[0.14em] text-[#402309]/90 leading-snug [text-wrap:balance]">
        {message}
      </p>
    </div>
  );
}
