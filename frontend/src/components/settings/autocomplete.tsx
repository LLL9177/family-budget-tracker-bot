type Props = {
  timezones: string[];
  onSelect: (timezone: string) => void;
  show: boolean;
  theme: "dark" | "light";
};

export default function TimezoneAutocomplete({
  timezones,
  onSelect,
  show,
  theme,
}: Props) {
  if (!show || timezones.length === 0) {
    return null;
  }

  return (
    <div
      className={`absolute top-full left-0 z-50 mt-2 flex max-h-60 w-full flex-col overflow-y-auto rounded-2xl border-2 p-2 shadow-xl backdrop-blur-xl ${
        theme === "dark"
          ? "border-white/20 bg-slate-900/95 text-white"
          : "border-slate-200 bg-white/95 text-slate-900"
      }`}
    >
      {timezones.map((tz) => (
        <button
          key={tz}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelect(tz)}
          className={`cursor-pointer rounded-lg px-3 py-2 text-left transition-colors ${
            theme === "dark" ? "hover:bg-white/10" : "hover:bg-slate-100"
          }`}
        >
          {tz}
        </button>
      ))}
    </div>
  );
}
