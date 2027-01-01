// One choice out of a short list. Each option is { value, label }.
export default function ChipFilter({ label, options, value, onChange }) {
  return (
    <div className="chip-filter" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
