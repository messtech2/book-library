type FormFieldProps = {
  name: string
  label: string
  type: string
  autoComplete?: string
}

export default function FormField({ name, label, type, autoComplete }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-ink focus:border-slate focus:outline-none"
      />
    </div>
  )
}