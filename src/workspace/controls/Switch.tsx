export interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const Switch = ({ label, checked, onChange, disabled }: SwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => { onChange(!checked); }}
    className="flex min-h-[var(--control)] w-full items-center justify-between gap-3 text-left text-ink-2 disabled:opacity-40"
  >
    {label}
    <span
      aria-hidden="true"
      className={`flex h-4 w-7 flex-none items-center rounded-full border px-px ${
        checked ? 'justify-end border-ink bg-ink' : 'border-[var(--edge)] bg-paper'}`}
    >
      <span className={`size-3 rounded-full bg-paper ${checked ? '' : 'border border-[var(--edge)]'}`} />
    </span>
  </button>
);
