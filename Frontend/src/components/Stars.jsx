export function Stars({ value }) {
  return <span className="stars" aria-label={`${value} out of 5`}>{"★".repeat(Math.round(value))}{"☆".repeat(5 - Math.round(value))}</span>;
}

export function StarInput({ value, onChange }) {
  return (
    <div className="stars input" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={n <= value ? "on" : ""} onClick={() => onChange(n)}>★</button>
      ))}
    </div>
  );
}
