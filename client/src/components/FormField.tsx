type FormFieldProps = {
  name: string
  label: string
  type: string
  autoComplete?: string
  defaultValue?: string | number
  required?: boolean
  min?: number
}

export default function FormField({
  name,
  label,
  type,
  autoComplete,
  defaultValue,
  required = true,
  min,
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-ink"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        required={required}
        min={min}
        className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-ink focus:border-slate focus:outline-none"
      />
    </div>
  )
}
