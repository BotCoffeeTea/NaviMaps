// Tuyến đường toàn quốc: chọn điểm đi/đến trong 34 tỉnh thành, tính tuyến bằng OSRM
// (dữ liệu OSM) rồi lấy giới hạn tốc độ, đèn tín hiệu và tên đường dọc tuyến từ Valhalla
// trace_attributes (dữ liệu OSM), chỉ dẫn làn từ turn:lanes OSM mà OSRM trả về trong
// các bước rẽ. Không có dữ liệu thì ghi rõ nguồn "Mặc định", không bịa số liệu.

import { haversine } from './traffic.js'

// 34 đơn vị hành chính cấp tỉnh (6 thành phố trực thuộc trung ương, 28 tỉnh).
export const PROVINCES = [
  { id: 'ha-noi', name: 'Hà Nội', short: 'Hà Nội', coords: [105.8542, 21.0285] },
  { id: 'ho-chi-minh', name: 'TP. Hồ Chí Minh', short: 'TP.HCM', coords: [106.7009, 10.7769] },
  { id: 'hai-phong', name: 'Hải Phòng', short: 'Hải Phòng', coords: [106.6881, 20.8449] },
  { id: 'da-nang', name: 'Đà Nẵng', short: 'Đà Nẵng', coords: [108.2068, 16.0544] },
  { id: 'can-tho', name: 'Cần Thơ', short: 'Cần Thơ', coords: [105.7889, 10.0452] },
  { id: 'hue', name: 'Huế', short: 'Huế', coords: [107.5909, 16.4637] },
  { id: 'an-giang', name: 'An Giang', short: 'An Giang', coords: [105.4326, 10.5216] },
  { id: 'bac-ninh', name: 'Bắc Ninh', short: 'Bắc Ninh', coords: [106.0763, 21.1861] },
  { id: 'ca-mau', name: 'Cà Mau', short: 'Cà Mau', coords: [105.1524, 9.1769] },
  { id: 'cao-bang', name: 'Cao Bằng', short: 'Cao Bằng', coords: [106.2570, 22.6657] },
  { id: 'dien-bien', name: 'Điện Biên', short: 'Điện Biên', coords: [103.0160, 21.3860] },
  { id: 'dak-lak', name: 'Đắk Lắk', short: 'Đắk Lắk', coords: [108.0382, 12.6667] },
  { id: 'dong-nai', name: 'Đồng Nai', short: 'Đồng Nai', coords: [106.8247, 10.9500] },
  { id: 'dong-thap', name: 'Đồng Tháp', short: 'Đồng Tháp', coords: [105.3376, 10.2904] },
  { id: 'gia-lai', name: 'Gia Lai', short: 'Gia Lai', coords: [108.0000, 13.9833] },
  { id: 'ha-tinh', name: 'Hà Tĩnh', short: 'Hà Tĩnh', coords: [105.9057, 18.3428] },
  { id: 'hung-yen', name: 'Hưng Yên', short: 'Hưng Yên', coords: [106.0511, 20.6464] },
  { id: 'khanh-hoa', name: 'Khánh Hòa', short: 'Khánh Hòa', coords: [109.1967, 12.2388] },
  { id: 'lai-chau', name: 'Lai Châu', short: 'Lai Châu', coords: [103.4580, 22.3960] },
  { id: 'lang-son', name: 'Lạng Sơn', short: 'Lạng Sơn', coords: [106.7610, 21.8537] },
  { id: 'lao-cai', name: 'Lào Cai', short: 'Lào Cai', coords: [103.9707, 22.4856] },
  { id: 'lam-dong', name: 'Lâm Đồng', short: 'Lâm Đồng', coords: [107.5909, 11.9404] },
  { id: 'nghe-an', name: 'Nghệ An', short: 'Nghệ An', coords: [105.6813, 18.6796] },
  { id: 'ninh-binh', name: 'Ninh Bình', short: 'Ninh Bình', coords: [105.9745, 20.2506] },
  { id: 'phu-tho', name: 'Phú Thọ', short: 'Phú Thọ', coords: [105.2280, 21.4200] },
  { id: 'quang-ngai', name: 'Quảng Ngãi', short: 'Quảng Ngãi', coords: [108.7923, 15.1205] },
  { id: 'quang-ninh', name: 'Quảng Ninh', short: 'Quảng Ninh', coords: [107.0807, 20.9511] },
  { id: 'quang-tri', name: 'Quảng Trị', short: 'Quảng Trị', coords: [106.5986, 16.7500] },
  { id: 'son-la', name: 'Sơn La', short: 'Sơn La', coords: [103.9180, 21.3270] },
  { id: 'tay-ninh', name: 'Tây Ninh', short: 'Tây Ninh', coords: [106.0987, 11.3100] },
  { id: 'thai-nguyen', name: 'Thái Nguyên', short: 'Thái Nguyên', coords: [105.8440, 21.5940] },
  { id: 'thanh-hoa', name: 'Thanh Hóa', short: 'Thanh Hóa', coords: [105.7788, 19.8067] },
  { id: 'tuyen-quang', name: 'Tuyên Quang', short: 'Tuyên Quang', coords: [105.2145, 21.8230] },
  { id: 'vinh-long', name: 'Vĩnh Long', short: 'Vĩnh Long', coords: [105.9722, 10.2530] }
]

// Nguồn OSRM: máy chủ FOSSGIS chạy trên hạ tầng riêng ổn định hơn máy demo công khai;
// máy demo router.project-osrm.org chỉ dùng khi nguồn chính lỗi.
const OSRM_ENDPOINTS = [
  'https://routing.openstreetmap.de/routed-car',
  'https://router.project-osrm.org'
]
// Valhalla công cộng (FOSSGIS) hiện chỉ có một máy chủ.
const VALHALLA_URL = 'https://valhalla1.openstreetmap.de/trace_attributes'

const fine = { day: '2-digit', month: '2-digit', year: 'numeric' }
export const TODAY = new Intl.DateTimeFormat('vi-VN', fine).format(new Date())

function abortError() {
  const err = new Error('Đã huỷ lập tuyến')
  err.name = 'AbortError'
  return err
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError())
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(abortError())
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function isRetryable(err) {
  if (err?.name === 'AbortError') return false
  if (err?.status) return err.status === 429 || err.status >= 500
  return true
}

async function withRetries(fn, { attempts = 2, signal } = {}) {
  let lastErr = null
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn(i)
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      lastErr = err
      if (!isRetryable(err) || i === attempts - 1) break
      await sleep(450 * (i + 1), signal)
    }
  }
  throw lastErr
}

async function fetchJson(url, options = {}, timeoutMs = 20000, outerSignal) {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const onAbort = () => controller.abort()
  if (outerSignal) {
    if (outerSignal.aborted) {
      clearTimeout(timer)
      throw abortError()
    }
    outerSignal.addEventListener('abort', onAbort, { once: true })
  }
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    if (!res.ok) {
      const err = new Error(`máy chủ trả lỗi HTTP ${res.status}`)
      err.status = res.status
      throw err
    }
    return await res.json()
  } catch (err) {
    if (outerSignal?.aborted) throw abortError()
    if (err?.name === 'AbortError') throw new Error(timedOut ? 'hết thời gian chờ' : 'lỗi kết nối mạng')
    if (err instanceof TypeError) throw new Error('lỗi kết nối mạng')
    throw err
  } finally {
    clearTimeout(timer)
    outerSignal?.removeEventListener('abort', onAbort)
  }
}

function encodePolyline6(coords) {
  const f = 1e6
  let out = ''
  let plat = 0
  let plon = 0
  const enc = (v) => {
    let x = v < 0 ? ~(v << 1) : v << 1
    let s = ''
    while (x >= 0x20) {
      s += String.fromCharCode((0x20 | (x & 0x1f)) + 63)
      x >>= 5
    }
    return s + String.fromCharCode(x + 63)
  }
  for (const [lon, lat] of coords) {
    const ilat = Math.round(lat * f)
    const ilon = Math.round(lon * f)
    out += enc(ilat - plat) + enc(ilon - plon)
    plat = ilat
    plon = ilon
  }
  return out
}

// Cộng dồn km theo tuyến và phép chiếu điểm gần nhất lên tuyến.
function makeRouteGeometry(coords) {
  const cumM = [0]
  for (let i = 1; i < coords.length; i += 1) {
    cumM.push(cumM[i - 1] + haversine(coords[i - 1], coords[i]))
  }
  const totalKm = cumM[cumM.length - 1] / 1000

  function pointAt(km) {
    const target = Math.max(0, Math.min(totalKm, km)) * 1000
    let lo = 0
    let hi = cumM.length - 1
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1
      if (cumM[mid] <= target) lo = mid
      else hi = mid
    }
    const a = coords[lo]
    const b = coords[hi]
    const span = cumM[hi] - cumM[lo] || 1
    const f = Math.max(0, Math.min(1, (target - cumM[lo]) / span))
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }

  function project(lon, lat) {
    const kx = 111320 * Math.cos((lat * Math.PI) / 180)
    let best = Infinity
    let bestKm = 0
    for (let i = 1; i < coords.length; i += 1) {
      const a = coords[i - 1]
      const b = coords[i]
      const ax = (a[0] - lon) * kx
      const ay = (a[1] - lat) * 111320
      const bx = (b[0] - lon) * kx
      const by = (b[1] - lat) * 111320
      const dx = bx - ax
      const dy = by - ay
      const len2 = dx * dx + dy * dy
      const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0
      const px = ax + dx * t
      const py = ay + dy * t
      const d2 = px * px + py * py
      if (d2 < best) {
        best = d2
        bestKm = (cumM[i - 1] + (cumM[i] - cumM[i - 1]) * t) / 1000
      }
    }
    return bestKm
  }

  return { totalKm, pointAt, project }
}

function parseSpeed(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.round(value)
  if (typeof value === 'string') {
    const m = value.match(/^(\d+(?:[.,]\d+)?)/)
    if (m) {
      const n = Number(m[1].replace(',', '.'))
      if (n > 0) return Math.round(n)
    }
  }
  return null
}

// Suy ra hướng rẽ từ OSRM maneuver và đổi chỉ dẫn làn sang dạng mũi tên của LaneGuide.
function directionFromManeuver(maneuver) {
  if (!maneuver) return 'straight'
  const m = maneuver.modifier || ''
  if (m.includes('uturn')) return null
  if (m.includes('left')) return 'left'
  if (m.includes('right')) return 'right'
  if (maneuver.type === 'roundabout' || maneuver.type === 'rotary') return 'right'
  return 'straight'
}

const DIR_LABEL = { left: 'Rẽ trái', right: 'Rẽ phải', straight: 'Đi thẳng' }
const IND_MAP = { left: 'left', 'slight left': 'left', 'sharp left': 'left', right: 'right', 'slight right': 'right', 'sharp right': 'right', straight: 'straight' }

// Xây các đoạn giới hạn tốc độ từ danh sách edge của Valhalla (hoặc từ bước OSRM nếu dự phòng).
function buildSegments(rawEdges, routeGeo, roadNameAtKm) {
  const segments = []
  for (const edge of rawEdges) {
    if (!(edge.toKm > edge.fromKm)) continue
    const last = segments[segments.length - 1]
    const canMerge = last && last.limit === edge.limit && last.source === edge.source &&
      (edge.source === 'Mặc định' || last.road === edge.road)
    if (canMerge) {
      last.toKm = edge.toKm
      if (edge.road && !last.names.includes(edge.road)) last.names.push(edge.road)
      if (edge.note) last.notes.add(edge.note)
      continue
    }
    segments.push({
      fromKm: edge.fromKm,
      toKm: edge.toKm,
      road: edge.road || roadNameAtKm(edge.fromKm),
      names: edge.road ? [edge.road] : [],
      limit: edge.limit,
      minLimit: null,
      source: edge.source,
      notes: new Set(edge.note ? [edge.note] : [])
    })
  }

  return segments.map((s, i) => {
    let road = s.road
    if (s.source === 'Mặc định') {
      const names = s.names.filter(Boolean)
      if (names.length === 0) road = roadNameAtKm(s.fromKm)
      else if (names.length === 1) road = names[0]
      else if (names.length <= 4) road = names.join(' – ')
      else road = `${names[0]} → ${names[names.length - 1]}`
    }
    return {
      id: `seg-${i + 1}`,
      road: road || 'Đường không tên',
      fromKm: s.fromKm,
      toKm: s.toKm,
      limit: s.limit,
      minLimit: s.minLimit,
      source: s.source,
      note: [...s.notes].join('; ')
    }
  })
}

// Dựng chỉ dẫn làn từ intersections.lanes của OSRM (OSM turn:lanes).
function buildLanes(steps, routeGeo, stepKmScale) {
  const lanes = []
  const stepSpans = []
  let c = 0
  for (const step of steps) {
    const len = (step.distance / 1000) * stepKmScale
    stepSpans.push({ fromKm: c, toKm: c + len, step })
    c += len
  }

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]
    const stepEnd = stepSpans[i].toKm
    const nextStep = steps[i + 1]
    for (const inter of step.intersections || []) {
      if (!inter.lanes || inter.lanes.length < 2 || !inter.location) continue
      const km = routeGeo.project(inter.location[0], inter.location[1])
      if (km <= 0.02) continue
      const target = stepEnd - km <= 0.05 && nextStep && nextStep.maneuver?.type !== 'arrive' ? nextStep : step
      const dir = directionFromManeuver(target.maneuver)
      if (!dir) continue
      const mapped = inter.lanes.map((l) => {
        const dirs = [...new Set((l.indications || []).map((x) => IND_MAP[x]).filter(Boolean))]
        return { dirs, valid: !!l.valid }
      })
      const shown = mapped.filter((l) => l.dirs.length > 0)
      if (shown.length < 2) continue
      const usable = shown.some((l) => l.valid && l.dirs.includes(dir))
      const outLanes = shown.map((l) => ({
        dirs: l.dirs,
        active: usable ? l.valid && l.dirs.includes(dir) : l.valid
      }))
      if (!outLanes.some((l) => l.active)) continue
      const targetName = target.name || target.ref || step.name || step.ref || 'đường phía trước'
      const title = `${DIR_LABEL[dir]} ${dir === 'straight' ? 'theo' : 'vào'} ${targetName}`
      const activeNos = outLanes.map((l, idx) => (l.active ? idx + 1 : null)).filter(Boolean)
      const entry = {
        km,
        title,
        lanes: outLanes,
        note: `${shown.length} làn; làn nên đi: ${activeNos.join(', ')}. Nguồn OSRM (OSM turn:lanes).`
      }
      const last = lanes[lanes.length - 1]
      if (last && km - last.km < 0.12) {
        if (last.title === title) lanes[lanes.length - 1] = entry
        else lanes.push(entry)
      } else {
        lanes.push(entry)
      }
    }
  }
  lanes.sort((a, b) => a.km - b.km)
  return lanes.map((l, i) => ({ ...l, id: `lane-${i + 1}` }))
}

function makeStepNameAt(steps, stepKmScale) {
  const spans = []
  let c = 0
  for (const step of steps) {
    const len = (step.distance / 1000) * stepKmScale
    const name = step.name || step.ref || ''
    spans.push({ fromKm: c, toKm: c + len, name })
    c += len
  }
  return (km) => {
    for (const s of spans) if (km >= s.fromKm && km <= s.toKm && s.name) return s.name
    for (let i = spans.length - 1; i >= 0; i -= 1) if (spans[i].toKm <= km && spans[i].name) return spans[i].name
    return 'Đường không tên'
  }
}

// Dựng dữ liệu tuyến từ kết quả OSRM + các edge Valhalla trace_attributes.
function buildRouteFromTrace(osm, trace, { failedChunks = 0, chunkCount = 0 } = {}) {
  const coords = osm.geometry.coordinates
  const routeGeo = makeRouteGeometry(coords)
  const routeKm = routeGeo.totalKm
  const stepKmScale = routeKm / (osm.distance / 1000)
  const steps = osm.steps || []
  const roadNameAtKm = makeStepNameAt(steps, stepKmScale)

  const traceStatus = !failedChunks ? 'full' : failedChunks >= chunkCount ? 'default' : 'partial'
  const traceWarning = traceStatus === 'default'
    ? `Không tải được giới hạn tốc độ/đèn từ OSM (Valhalla) cho cả ${chunkCount} đoạn; đã dùng giới hạn mặc định. Bấm «Thử lại dữ liệu OSM» để tải lại. Chỉ dẫn làn vẫn lấy từ OSRM/OSM.`
    : traceStatus === 'partial'
      ? `Thiếu dữ liệu OSM cho ${failedChunks}/${chunkCount} đoạn tuyến; đoạn đó dùng giới hạn mặc định 50 km/h. Bấm «Thử lại dữ liệu OSM» để tải lại. Chỉ dẫn làn vẫn lấy từ OSRM/OSM.`
      : ''

  const traceEdges = Array.isArray(trace?.edges) ? trace.edges : []
  const traceKm = traceEdges.reduce((sum, e) => sum + Math.max(0, Number(e.length) || 0), 0)
  let rawEdges = []
  if (traceEdges.length > 0 && traceKm > 0.05) {
    const scale = routeKm / traceKm
    let km = 0
    let prevRoad = ''
    rawEdges = traceEdges.map((e) => {
      const len = Math.max(0, Number(e.length) || 0) * scale
      const fromKm = km
      km += len
      const road = (e.names || []).filter(Boolean).join(' / ') || prevRoad || ''
      if (road) prevRoad = road
      const posted = parseSpeed(e.speed_limit)
      const isMotorway = e.road_class === 'motorway'
      const fallback = isMotorway ? 100 : 50
      return {
        fromKm,
        toKm: Math.min(routeKm, km),
        km: Math.min(routeKm, km),
        road,
        limit: posted ?? fallback,
        exact: posted != null,
        source: posted != null ? 'OSM' : 'Mặc định',
        note: e._fallbackSpan
          ? 'Không tải được dữ liệu OSM cho đoạn này, dùng mặc định 50 km/h'
          : (posted != null ? '' : `Thiếu maxspeed trong OSM, dùng mặc định ${fallback} km/h`),
        signal: e.traffic_signal === true,
        wayId: e.way_id
      }
    })
    if (rawEdges.length) rawEdges[rawEdges.length - 1].toKm = routeKm

    // Thiếu maxspeed trong một đoạn ngắn (<350 m) nằm giữa hai đoạn OSM cùng giới hạn:
    // dùng giới hạn kề đó thay vì mặc định 50, nguồn vẫn ghi rõ "Mặc định".
    for (let i = 0; i < rawEdges.length; i += 1) {
      if (rawEdges[i].exact) continue
      let j = i
      while (j + 1 < rawEdges.length && !rawEdges[j + 1].exact) j += 1
      const spanKm = rawEdges[j].toKm - rawEdges[i].fromKm
      const prev = rawEdges[i - 1]
      const next = rawEdges[j + 1]
      if (spanKm < 0.35 && prev && next && prev.exact && next.exact && prev.limit === next.limit) {
        for (let k = i; k <= j; k += 1) {
          rawEdges[k].limit = prev.limit
          rawEdges[k].note = `Thiếu maxspeed trong OSM; dùng giới hạn kề ${prev.limit} km/h`
        }
      }
      i = j
    }

    // Bỏ qua maxspeed OSM thấp bất thường của một đoạn ngắn (<150 m) nằm giữa hai đoạn cùng giới hạn cao hơn.
    for (let i = 0; i < rawEdges.length; i += 1) {
      const cur = rawEdges[i]
      if (!cur.exact) continue
      let j = i
      while (j + 1 < rawEdges.length && rawEdges[j + 1].exact && rawEdges[j + 1].limit === cur.limit) j += 1
      const spanKm = rawEdges[j].toKm - rawEdges[i].fromKm
      const prev = rawEdges[i - 1]
      const next = rawEdges[j + 1]
      if (spanKm < 0.15 && prev && next && prev.limit === next.limit && prev.limit > cur.limit) {
        for (let k = i; k <= j; k += 1) {
          rawEdges[k].limit = prev.limit
          rawEdges[k].source = prev.source === 'OSM' ? 'OSM' : 'Mặc định'
          rawEdges[k].note = `Bỏ qua maxspeed OSM thấp bất thường (<150 m); dùng giới hạn kề ${prev.limit} km/h`
          rawEdges[k].exact = false
        }
      }
      i = j
    }
  }

  // Đảm bảo các đoạn phủ kín 0 → routeKm (nếu trace hụt vài mét đầu/cuối).
  if (rawEdges.length) {
    if (rawEdges[0].fromKm > 0.001) {
      rawEdges.unshift({ ...rawEdges[0], fromKm: 0, toKm: rawEdges[0].fromKm, signal: false })
    }
    rawEdges[0].fromKm = 0
    rawEdges[rawEdges.length - 1].toKm = routeKm
    for (let i = 1; i < rawEdges.length; i += 1) rawEdges[i].fromKm = rawEdges[i - 1].toKm
  }

  const segments = buildSegments(rawEdges, routeGeo, roadNameAtKm)

  const signs = []
  for (let i = 1; i < segments.length; i += 1) {
    const seg = segments[i]
    const prev = segments[i - 1]
    if (seg.limit === prev.limit || seg.fromKm < 0.02) continue
    signs.push({
      km: seg.fromKm,
      type: 'speed',
      value: seg.limit,
      title: `Tốc độ ${seg.limit} km/h`,
      road: seg.road,
      note: `Bắt đầu đoạn giới hạn ${seg.limit} km/h`,
      source: seg.source,
      coords: routeGeo.pointAt(seg.fromKm)
    })
  }

  const signals = []
  for (const edge of rawEdges) {
    if (!edge.signal) continue
    const km = Math.min(routeKm - 0.005, Math.max(0.02, edge.toKm - 0.012))
    if (km < 0.02) continue
    const last = signals[signals.length - 1]
    if (last && km - last.km < 0.06) continue
    const road = segments.find((s) => km >= s.fromKm && km <= s.toKm)?.road || edge.road || roadNameAtKm(km)
    signals.push({ km, road, coords: routeGeo.pointAt(km) })
  }
  for (const sig of signals) {
    signs.push({
      km: sig.km,
      type: 'traffic_signal',
      value: null,
      title: 'Đèn tín hiệu',
      road: sig.road,
      note: 'Đèn tín hiệu giao thông (OSM)',
      source: 'OSM',
      coords: sig.coords
    })
  }
  signs.sort((a, b) => a.km - b.km)
  const sortedSigns = signs.map((s, i) => ({ ...s, id: `sign-${i + 1}` }))
  const lanes = buildLanes(steps, routeGeo, stepKmScale)

  const speedCount = sortedSigns.filter((s) => s.type === 'speed').length
  const signalCount = sortedSigns.length - speedCount
  const noteParts = [
    traceWarning || 'Giới hạn tốc độ, tên đường và đèn tín hiệu lấy từ OSM qua Valhalla; chỉ dẫn làn lấy từ turn:lanes OSM qua OSRM.',
    `Có ${segments.length} đoạn giới hạn tốc độ, ${speedCount} biển tốc độ, ${signalCount} đèn tín hiệu và ${lanes.length} điểm chỉ dẫn làn.`
  ]

  return {
    coords,
    distanceKm: routeKm,
    osrmMinutes: osm.duration / 60,
    geometryRoute: routeGeo,
    segments,
    signs: sortedSigns,
    signals: signals.map((s) => ({ road: s.road, km: s.km })),
    lanes,
    note: noteParts.join(' '),
    source: traceWarning ? 'OSRM (thiếu dữ liệu OSM)' : 'OSRM + Valhalla (OSM)',
    traceStatus,
    failedChunks,
    chunkCount
  }
}

// Chia tuyến thành các đoạn ≤140 km: Valhalla trace_attributes giới hạn 200 km mỗi lần gọi.
function splitTraceChunks(coords, maxKm = 140) {
  const cum = [0]
  for (let i = 1; i < coords.length; i += 1) {
    cum.push(cum[i - 1] + haversine(coords[i - 1], coords[i]) / 1000)
  }
  const chunks = []
  let start = 0
  for (let i = 1; i < coords.length; i += 1) {
    if (cum[i] - cum[start] >= maxKm) {
      chunks.push({ fromKm: cum[start], toKm: cum[i], coords: coords.slice(start, i + 1) })
      start = i
    }
  }
  if (start < coords.length - 1) {
    chunks.push({ fromKm: cum[start], toKm: cum[cum.length - 1], coords: coords.slice(start) })
  }
  if (chunks.length === 0) {
    chunks.push({ fromKm: 0, toKm: cum[cum.length - 1], coords })
  }
  return chunks
}

// Chuyển kết quả các đoạn trace thành danh sách edge; đoạn lỗi thay bằng đoạn mặc định.
function combineChunkEdges(chunks, results, roadNameAtKm) {
  const combined = []
  let failedChunks = 0
  chunks.forEach((chunk, idx) => {
    const spanKm = chunk.toKm - chunk.fromKm
    const edges = results[idx]
    const sumKm = edges ? edges.reduce((s, e) => s + (Number(e.length) || 0), 0) : 0
    if (sumKm > 0.02) {
      // Co giãn nhẹ độ dài edge cho khớp đúng km của đoạn theo hình học OSRM.
      const scale = spanKm / sumKm
      for (const e of edges) combined.push({ ...e, length: Math.max(0, Number(e.length) || 0) * scale })
      return
    }
    failedChunks += 1
    combined.push({
      length: spanKm,
      names: [roadNameAtKm(chunk.fromKm)],
      road_class: '',
      traffic_signal: false,
      _fallbackSpan: true
    })
  })
  return { combined, failedChunks }
}

function traceRequestBody(coords) {
  return JSON.stringify({
    encoded_polyline: encodePolyline6(coords),
    shape_format: 'polyline6',
    costing: 'auto',
    shape_match: 'map_snap',
    units: 'kilometers',
    filters: {
      action: 'include',
      attributes: [
        'edge.names', 'edge.speed_limit', 'edge.way_id', 'edge.length',
        'edge.traffic_signal', 'edge.road_class'
      ]
    }
  })
}

async function traceChunk(coords, signal) {
  const res = await withRetries(
    () => fetchJson(VALHALLA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: traceRequestBody(coords)
    }, 20000, signal),
    { attempts: 3, signal }
  )
  const edges = Array.isArray(res?.edges) ? res.edges : []
  const sumKm = edges.reduce((s, e) => s + (Number(e.length) || 0), 0)
  if (!edges.length || sumKm <= 0.05) throw new Error('máy chủ không trả về dữ liệu đường')
  return edges
}

async function loadTrace(osm, onProgress, signal) {
  const coords = osm.geometry.coordinates
  const routeGeo = makeRouteGeometry(coords)
  const roadNameAtKm = makeStepNameAt(osm.steps || [], routeGeo.totalKm / (osm.distance / 1000))
  const chunks = splitTraceChunks(coords)
  const total = chunks.length
  onProgress?.({ stage: 'trace', done: 0, total })
  const results = new Array(total)
  let cursor = 0
  let done = 0
  const worker = async () => {
    while (cursor < total) {
      if (signal?.aborted) throw abortError()
      const idx = cursor
      cursor += 1
      try {
        results[idx] = await traceChunk(chunks[idx].coords, signal)
      } catch (e) {
        if (e?.name === 'AbortError') throw e
        results[idx] = null
      }
      done += 1
      onProgress?.({ stage: 'trace', done, total })
    }
  }
  // Tối đa 2 luồng song song để giảm nguy cơ bị máy chủ công cộng giới hạn tần suất.
  await Promise.all(Array.from({ length: Math.min(2, total) }, () => worker()))
  onProgress?.({ stage: 'build' })
  const { combined, failedChunks } = combineChunkEdges(chunks, results, roadNameAtKm)
  return { combined, failedChunks, chunkCount: total }
}

async function traceAndBuild(base, osm, onProgress, signal) {
  const { combined, failedChunks, chunkCount } = await loadTrace(osm, onProgress, signal)
  return {
    ...base,
    ...buildRouteFromTrace(osm, { edges: combined }, { failedChunks, chunkCount }),
    traceInput: osm
  }
}

async function requestOsrmRoute(from, to, signal) {
  const [flon, flat] = from.coords
  const [tlon, tlat] = to.coords
  const path = `/route/v1/driving/${flon},${flat};${tlon},${tlat}?overview=full&geometries=geojson&steps=true&alternatives=false`
  let lastErr = null
  for (const base of OSRM_ENDPOINTS) {
    try {
      const data = await withRetries(
        () => fetchJson(`${base}${path}`, {}, 25000, signal),
        { attempts: 2, signal }
      )
      const r = data.routes?.[0]
      if (!r || !r.legs?.[0]?.steps || (r.geometry?.coordinates?.length || 0) < 2) {
        lastErr = new Error('máy chủ không trả về tuyến')
        continue
      }
      return { r, host: new URL(base).host }
    } catch (e) {
      if (e?.name === 'AbortError') throw e
      lastErr = e
    }
  }
  throw new Error(`Không kết nối được máy chủ tính tuyến OSRM (đã thử ${OSRM_ENDPOINTS.length} nguồn): ${lastErr?.message || 'lỗi mạng'}.`)
}

// Tính tuyến giữa hai tỉnh/thành và lấy dữ liệu OSM dọc tuyến.
export async function planNationalRoute(from, to, onProgress, signal) {
  if (!from || !to) throw new Error('Thiếu điểm đi hoặc điểm đến')
  onProgress?.({ stage: 'routing' })
  const { r, host } = await requestOsrmRoute(from, to, signal)
  const steps = r.legs.flatMap((leg) => leg.steps)
  const coords = r.geometry.coordinates
  const osm = { geometry: r.geometry, distance: r.distance, duration: r.duration, steps }
  const base = {
    id: `trip-${from.id}-${to.id}`,
    name: `${from.short} → ${to.short}`,
    start: {
      short: from.short,
      ward: from.name,
      place: from.name,
      address: 'Điểm đi',
      coords: coords[0]
    },
    end: {
      short: to.short,
      ward: to.name,
      place: to.name,
      address: 'Điểm đến',
      coords: coords[coords.length - 1]
    },
    osrmHost: host
  }
  return traceAndBuild(base, osm, onProgress, signal)
}

// Tải lại dữ liệu giới hạn tốc độ/đèn cho tuyến đã có, không cần tính lại tuyến OSRM.
export async function retryNationalTrace(trip, onProgress, signal) {
  if (!trip?.traceInput) throw new Error('không có dữ liệu tuyến để tải lại')
  const { traceInput, ...base } = trip
  return traceAndBuild(base, traceInput, onProgress, signal)
}
