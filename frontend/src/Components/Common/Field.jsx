// Labelled input with an optional hint / error / success message underneath
export default function Field({ label, id, error, success, hint, children, ...inputProps }) {
  const state = error ? 'is-error' : success ? 'is-success' : '';
  const message = error || success || hint;
  return (
    <div className="field">
      {label && <label className="field-label" htmlFor={id}>{label}</label>}
      {children || (
        <input id={id} className={`input ${state}`} aria-invalid={!!error} {...inputProps} />
      )}
      {message && <p className={`field-hint ${state}`}>{message}</p>}
    </div>
  );
}
