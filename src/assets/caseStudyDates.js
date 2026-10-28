/** Format a date without inventing precision or shifting date-only values by timezone. */
function formatDate(value, granularity, preserveInvalid = true) {
  if (value == null || value === '') return ''

  const raw = value instanceof Date ? '' : String(value).trim()
  const invalid = preserveInvalid ? raw : ''
  if (!(value instanceof Date) && !raw) return ''
  let date = value
  let precision = String(granularity || '').toLowerCase()

  if (!(value instanceof Date)) {
    const parts = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(raw)
    if (parts) {
      const year = Number(parts[1])
      const month = Number(parts[2] || 1)
      const day = Number(parts[3] || 1)
      date = new Date(0)
      date.setUTCFullYear(year, month - 1, day)
      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      )
        return invalid
      precision ||= parts[3] ? 'date' : parts[2] ? 'month' : 'year'
    } else if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
      date = new Date(raw)
    } else {
      return invalid
    }
  }

  if (Number.isNaN(date.getTime())) return invalid
  const options = { timeZone: 'UTC', year: 'numeric' }
  if (precision !== 'year') options.month = 'long'
  if (precision !== 'year' && precision !== 'month') options.day = 'numeric'
  return date.toLocaleDateString('default', options)
}

/**
 * Shared sidebar/PowerPoint date display. Prefer the new range fields; use legacy
 * date or incident-date only when neither endpoint is supplied. The new range
 * contract defines an absent end as ongoing. Legacy single dates remain single.
 */
export function formatCaseStudyIncidentDate(caseStudy = {}) {
  const start = formatDate(
    caseStudy['start-date'],
    caseStudy['start-date-granularity'] || caseStudy['date-granularity']
  )
  const end = formatDate(
    caseStudy['end-date'],
    caseStudy['end-date-granularity'] || caseStudy['date-granularity']
  )
  if (start && end) return start === end ? start : `${start} – ${end}`
  if (
    start &&
    (caseStudy['end-date'] == null || caseStudy['end-date'] === '') &&
    formatDate(caseStudy['start-date'], caseStudy['start-date-granularity'], false)
  )
    return `${start} – Ongoing`
  if (start || end) return start || end

  return (
    formatDate(caseStudy.date, caseStudy['date-granularity']) ||
    formatDate(caseStudy['incident-date'], caseStudy['incident-date-granularity'])
  )
}
