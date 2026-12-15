// Biểu tượng biển báo và camera vẽ bằng SVG (thiết kế gốc, không dùng tài sản của ứng dụng khác).

const wrap = (inner) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" focusable="false">${inner}</svg>`

function speedSVG(value) {
  return wrap(`
    <circle cx="24" cy="24" r="21.5" fill="#ffffff" stroke="#e11d48" stroke-width="5"/>
    <text x="24" y="30.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif"
      font-size="${String(value).length > 2 ? 16 : 19}" font-weight="800" fill="#0f172a">${value}</text>
  `)
}

const noParkingSVG = wrap(`
  <circle cx="24" cy="24" r="21.5" fill="#1d4ed8" stroke="#e11d48" stroke-width="5"/>
  <text x="24" y="31" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="800" fill="#ffffff">P</text>
  <line x1="12" y1="36" x2="36" y2="12" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
`)

const noEntrySVG = wrap(`
  <circle cx="24" cy="24" r="21.5" fill="#e11d48"/>
  <rect x="12" y="20.5" width="24" height="7" rx="2" fill="#ffffff"/>
`)

const schoolSVG = wrap(`
  <path d="M24 3.5 L45 42 H3 Z" fill="#fbbf24" stroke="#e11d48" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="20" cy="23" r="3.2" fill="#0f172a"/>
  <path d="M20 26.5 V34 M20 29 L15.5 31.5 M20 29 L24.5 31.5 M20 34 L17 39.5 M20 34 L23 39.5" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="29" cy="26" r="2.6" fill="#0f172a"/>
  <path d="M29 28.8 V34 M29 31 L25.8 32.8 M29 31 L32.2 32.8 M29 34 L27 38 M29 34 L31 38" stroke="#0f172a" stroke-width="2.1" stroke-linecap="round"/>
`)

const railwaySVG = wrap(`
  <path d="M24 3.5 L45 42 H3 Z" fill="#ffffff" stroke="#e11d48" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M17 38 V24 M31 38 V24 M13 31 H35 M13 35 H35" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
`)

const noMotorbikeSVG = wrap(`
  <circle cx="24" cy="24" r="21.5" fill="#ffffff" stroke="#e11d48" stroke-width="5"/>
  <circle cx="16" cy="30" r="5.5" fill="none" stroke="#0f172a" stroke-width="2.8"/>
  <circle cx="33" cy="30" r="5.5" fill="none" stroke="#0f172a" stroke-width="2.8"/>
  <path d="M16 30 L22 21 H29 L33 30 M22 21 H27 M24 21 L26 26 H19" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="10" y1="39" x2="39" y2="9" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
`)

const noOvertakingSVG = wrap(`
  <circle cx="24" cy="24" r="21.5" fill="#ffffff" stroke="#e11d48" stroke-width="5"/>
  <rect x="13" y="24" width="9" height="14" rx="3" fill="#e11d48"/>
  <rect x="26" y="10" width="9" height="14" rx="3" fill="#0f172a"/>
`)

const cameraSVG = wrap(`
  <rect x="4" y="8" width="40" height="32" rx="10" fill="#0f172a"/>
  <rect x="11" y="17" width="19" height="14" rx="3" fill="#ffffff"/>
  <path d="M30 22 L38 18 V30 L30 26 Z" fill="#ffffff"/>
  <circle cx="17" cy="24" r="3.2" fill="#0f172a"/>
`)

const cameraRedSVG = wrap(`
  <rect x="4" y="8" width="40" height="32" rx="10" fill="#be123c"/>
  <rect x="11" y="17" width="19" height="14" rx="3" fill="#ffffff"/>
  <path d="M30 22 L38 18 V30 L30 26 Z" fill="#ffffff"/>
  <circle cx="17" cy="24" r="3.2" fill="#be123c"/>
`)

const trafficSignalSVG = wrap(`
  <rect x="15" y="4" width="18" height="40" rx="7" fill="#0f172a"/>
  <circle cx="24" cy="13" r="4" fill="#f43f5e"/>
  <circle cx="24" cy="24" r="4" fill="#fbbf24"/>
  <circle cx="24" cy="35" r="4" fill="#22c55e"/>
`)

const cameraComboSVG = wrap(`
  <rect x="4" y="8" width="40" height="32" rx="10" fill="#1d4ed8"/>
  <rect x="11" y="17" width="19" height="14" rx="3" fill="#ffffff"/>
  <path d="M30 22 L38 18 V30 L30 26 Z" fill="#ffffff"/>
  <circle cx="17" cy="24" r="3.2" fill="#1d4ed8"/>
  <circle cx="38" cy="13" r="3" fill="#22c55e"/>
`)

const CACHE = {}

export function signMarkup(type, value) {
  const key = `${type}-${value ?? ''}`
  if (CACHE[key]) return CACHE[key]
  let html
  switch (type) {
    case 'speed': html = speedSVG(value ?? 50); break
    case 'no_parking': html = noParkingSVG; break
    case 'no_entry': html = noEntrySVG; break
    case 'school': html = schoolSVG; break
    case 'railway': html = railwaySVG; break
    case 'no_motorbike': html = noMotorbikeSVG; break
    case 'no_overtaking': html = noOvertakingSVG; break
    case 'traffic_signal': html = trafficSignalSVG; break
    case 'camera_speed': html = cameraSVG; break
    case 'camera_redlight': html = cameraRedSVG; break
    case 'camera_combo': html = cameraComboSVG; break
    default: html = cameraSVG
  }
  CACHE[key] = html
  return html
}
