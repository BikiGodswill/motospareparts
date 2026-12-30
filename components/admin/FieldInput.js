import ImageField from "./ImageField";

export default function FieldInput({ field, value, options = [] }) {
  const { name, label, type = "text", required, rows = 4, step, min } = field;
  if (type === "image") return <ImageField name={name} label={label} value={value} />;
  if (type === "checkbox") return <label className="flex items-center gap-2"><input type="checkbox" name={name} defaultChecked={Boolean(value)} /> {label}</label>;
  const shared = { name, required, defaultValue: value ?? "", className: "input" };
  return (
    <label className="block">
      <span className="label">{label}</span>
      {type === "textarea" ? <textarea {...shared} rows={rows} />
        : type === "select" ? <select {...shared}><option value="">None</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        : <input {...shared} type={type} step={step} min={min} />}
    </label>
  );
}
