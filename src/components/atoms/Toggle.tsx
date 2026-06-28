interface ToggleProps {
  on: boolean;
  onChange: (next: boolean) => void;
}

export function Toggle({ on, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className={`toggle ${on ? "on" : ""}`}
      aria-pressed={on}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  );
}
