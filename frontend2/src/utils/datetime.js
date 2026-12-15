/** Convert datetime-local values to LocalDateTime-friendly ISO strings. */
export function toLocalDateTime(value) {
  if (!value) return value
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return `${value}:00`
  return value
}

/** Trim datetime values for datetime-local inputs. */
export function toDateTimeLocal(value) {
  if (!value) return ''
  return String(value).slice(0, 16)
}
