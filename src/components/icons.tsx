const PATHS = {
  search: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500l5 5",
  menu: "M3 8h18M3 16h18",
  close: "m5 5 14 14M19 5 5 19",
  prev: "m15 5-7 7 7 7",
  next: "m9 5 7 7-7 7",
  pause: "M8 5v14M16 5v14",
  play: "M7 4v16l13-8z",
  link: "M9.500 14.500l5-5M11 6.500l1.500-1.500a4.600 4.600 0 0 1 6.500 6.500L17.500 13M13 17.500 11.500 19A4.600 4.600 0 0 1 5 12.500L6.500 11",
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
