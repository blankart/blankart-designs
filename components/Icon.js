const ICONS = {
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  back: "M20 12H4M10 6l-6 6 6 6",
  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  pause: "M9 5v14M15 5v14",
  play: "M8 5l11 7-11 7z",
};

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function IconButton({ className, name, label, ...rest }) {
  return (
    <button type="button" className={className} aria-label={label} {...rest}>
      <Icon name={name} />
    </button>
  );
}
