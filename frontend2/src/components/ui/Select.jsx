export default function Select({
  label,
  id,
  error,
  children,
  className = '',
  ...props
}) {
  const inputId = id || props.name
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label && (
        <span className="text-xs font-semibold uppercase tracking-[0.04em] text-[#6b6b75]">{label}</span>
      )}
      <select
        id={inputId}
        className="w-full rounded-xl border border-[#e8e6ef] bg-white px-3.5 py-2.5 text-sm text-[#17171c] outline-none transition focus:border-[#111] focus:ring-2 focus:ring-[#11111112]"
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-[#a14646]">{error}</span>}
    </label>
  )
}
