const styles = {
  error: 'bg-danger-soft text-danger border-red-100',
  success: 'bg-success-soft text-success border-green-100',
  info: 'bg-accent-soft text-accent-dark border-teal-100',
}

export default function Alert({ type = 'info', children, className = '' }) {
  if (!children) return null
  return (
    <div
      className={`rounded-xl border px-3.5 py-3 text-sm ${styles[type]} ${className}`}
      role="alert"
    >
      {children}
    </div>
  )
}
