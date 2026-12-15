export default function Textarea({
  label,
  id,
  error,
  className = '',
  rows = 3,
  ...props
}) {
  const inputId = id || props.name
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label && (
        <span className="text-xs font-semibold uppercase tracking-[0.04em] text-[#6b6b75]">{label}</span>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className="w-full resize-y rounded-xl border border-[#e8e6ef] bg-white px-3.5 py-2.5 text-sm text-[#17171c] outline-none transition placeholder:text-[#a0a0aa] focus:border-[#111] focus:ring-2 focus:ring-[#11111112]"
        {...props}
      />
      {error && <span className="text-xs text-[#a14646]">{error}</span>}
    </label>
  )
}
