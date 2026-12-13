const COLORS: Record<string, { bg: string; color: string }> = {
  'mellamowalter.cl': { bg: '#DBEAFE', color: '#2563EB' },
  'ensustenta':       { bg: '#D1FAE5', color: '#059669' },
}
const DEFAULT = { bg: '#F1F5F9', color: '#64748B' }

export function acctBadgeStyle(username: string): React.CSSProperties {
  const c = COLORS[username] ?? DEFAULT
  return { fontSize: 10, fontWeight: 700, background: c.bg, color: c.color, padding: '2px 7px', borderRadius: 4 }
}
