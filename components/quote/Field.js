export default function Field({ label, name, error, as: Tag = "input", ...props }) {
  return (
    <label className="block">
      <span className="label">{label} *</span>
      <Tag name={name} required className="input" aria-invalid={Boolean(error)} {...props} />
      {error && <span role="alert" className="mt-1 block text-sm text-racing">{error}</span>}
    </label>
  );
}
