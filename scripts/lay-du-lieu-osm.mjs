// Lấy dữ liệu thật từ OpenStreetMap cho cung đường mô phỏng Bắc Giang → Kinh Bắc:
// giới hạn tốc độ (maxspeed, minspeed), biển báo suy ra từ thẻ OSM, đèn tín hiệu
// (highway=traffic_signals) và chỉ dẫn làn (turn:lanes). Ghi ra src/data/simulation-osm.js.
// Dùng: npm run osm
//
// Cách làm: gọi API bản đồ OSM cho các ô bao quanh tuyến, chọn way mà tuyến đi qua
// (lấy mẫu mỗi 4 m, ưu tiên way đang đi để không nhảy sang đường cắt ngang), rồi dựng
// các đoạn liên tục theo km. Các đoạn liền nhau cùng giới hạn mặc định được gộp lại.
// Way không có maxspeed dùng mức mặc định và ghi rõ "Mặc định". Đoạn cao tốc ngắn (< 150 m)
// gắn maxspeed thấp hơn hẳn hai đoạn liền kề bị coi là bất thường và được ghi chú, bỏ qua.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { SIM_ROUTE } from '../src/data/simulation.js'
import { haversine } from '../src/data/traffic.js'

const CACHE = '/tmp/navimaps-osm-parts.json'
const UA = 'NaviMaps-demo/1.0 (https://github.com/BotCoffeeTea/NaviMaps)'
const today = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())

// 1. Tải dữ liệu OSM (hoặc dùng bản đệm nếu có)
async function fetchParts() {
  if (existsSync(CACHE)) return JSON.parse(readFileSync(CACHE, 'utf8'))
  const pts = SIM_ROUTE.coords
  const pad = 0.00035
  const boxes = []
  for (let i = 0; i < pts.length - 1; i += 5) {
    const seg = pts.slice(i, Math.min(pts.length, i + 6))
    const lon = seg.map((p) => p[0])
    const lat = seg.map((p) => p[1])
    boxes.push([Math.min(...lon) - pad, Math.min(...lat) - pad, Math.max(...lon) + pad, Math.max(...lat) + pad])
  }
  const parts = []
  for (const b of boxes) {
    const bbox = b.map((v) => v.toFixed(5)).join(',')
    const res = await fetch(`https://api.openstreetmap.org/api/0.6/map?bbox=${bbox}`, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(`OSM API trả về ${res.status} cho bbox ${bbox}`)
    parts.push(await res.text())
    await new Promise((r) => setTimeout(r, 400))
  }
  writeFileSync(CACHE, JSON.stringify(parts))
  return parts
}

// 2. Bóc tách node/way từ XML
function parseParts(parts) {
  const nodes = new Map()
  const ways = new Map()
  const attr = (s, k) => (s.match(new RegExp(`${k}="([^"]*)"`)) || [])[1]
  const tagMap = (s) => Object.fromEntries([...s.matchAll(/<tag k="([^"]*)" v="([^"]*)"\/>/g)].map((t) => [t[1], t[2]]))
  for (const xml of parts) {
    for (const m of xml.matchAll(/<node id="(\d+)"([^>]*?)(\/>|>([\s\S]*?)<\/node>)/g)) {
      const lat = attr(m[2], 'lat')
      const lon = attr(m[2], 'lon')
      if (lat == null || lon == null) continue
      const tags = tagMap(m[4] || '')
      const prev = nodes.get(m[1])
      if (!prev || (!Object.keys(prev.tags).length && Object.keys(tags).length)) {
        nodes.set(m[1], { id: m[1], lon: +lon, lat: +lat, tags })
      }
    }
    for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
      if (ways.has(m[1])) continue
      const nds = [...m[2].matchAll(/<nd ref="(\d+)"\/>/g)].map((x) => x[1])
      ways.set(m[1], { id: m[1], nds, tags: tagMap(m[2]) })
    }
  }
  return { nodes, ways }
}

// 3. Hình học tuyến: km, toạ độ, phép chiếu
const R = SIM_ROUTE.coords
const cum = [0]
for (let i = 1; i < R.length; i += 1) cum.push(cum[i - 1] + haversine(R[i - 1], R[i]))
const TOTAL_M = cum[cum.length - 1]
const TOTAL_KM = TOTAL_M / 1000

function atKm(km) {
  const target = Math.max(0, Math.min(TOTAL_M, km * 1000))
  let i = 1
  while (i < cum.length - 1 && cum[i] < target) i += 1
  const f = (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)
  return [R[i - 1][0] + (R[i][0] - R[i - 1][0]) * f, R[i - 1][1] + (R[i][1] - R[i - 1][1]) * f]
}

const KX = Math.cos((21.23 * Math.PI) / 180) * 111320
const KY = 110540

function project(lon, lat) {
  let best = { d: 1e9, km: 0 }
  for (let i = 0; i < R.length - 1; i += 1) {
    const ax = (R[i][0] - lon) * KX
    const ay = (R[i][1] - lat) * KY
    const bx = (R[i + 1][0] - lon) * KX
    const by = (R[i + 1][1] - lat) * KY
    const dx = bx - ax
    const dy = by - ay
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
    const d = Math.hypot(ax + dx * t, ay + dy * t)
    if (d < best.d) best = { d, km: (cum[i] + (cum[i + 1] - cum[i]) * t) / 1000 }
  }
  return best
}

const { nodes, ways } = parseParts(await fetchParts())
const SKIP = new Set(['footway', 'path', 'cycleway', 'steps', 'pedestrian', 'construction', 'proposed'])
const geoms = []
for (const w of ways.values()) {
  if (!w.tags.highway || SKIP.has(w.tags.highway)) continue
  const pts = w.nds.map((id) => nodes.get(id)).filter(Boolean)
  if (pts.length >= 2) geoms.push({ w, pts })
}

function distToWay(pt, pts) {
  let best = 1e9
  const [lon, lat] = pt
  for (let i = 0; i < pts.length - 1; i += 1) {
    const ax = (pts[i].lon - lon) * KX
    const ay = (pts[i].lat - lat) * KY
    const bx = (pts[i + 1].lon - lon) * KX
    const by = (pts[i + 1].lat - lat) * KY
    const dx = bx - ax
    const dy = by - ay
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
    const d = Math.hypot(ax + dx * t, ay + dy * t)
    if (d < best) best = d
  }
  return best
}

// 4. Chọn way cho từng mẫu dọc tuyến
const STEP_KM = 0.004
const samples = []
let prevWay = null
let worst = 0
for (let km = 0; km <= TOTAL_KM + 1e-9; km += STEP_KM) {
  const k = Math.min(km, TOTAL_KM)
  const pt = atKm(k)
  const cands = []
  for (const g of geoms) {
    const d = distToWay(pt, g.pts)
    if (d <= 12) cands.push({ w: g.w, d })
  }
  if (!cands.length) { samples.push({ km: k, id: null }); prevWay = null; continue }
  cands.sort((a, b) => a.d - b.d)
  const minD = cands[0].d
  worst = Math.max(worst, minD)
  // Giữ way đang đi nếu nó vẫn ở sát tuyến (tránh nhảy sang đường cắt ngang hoặc nhánh song song).
  const near = cands.filter((c) => c.d <= minD + 2.5)
  const pick = near.find((c) => c.w.id === prevWay) || cands[0]
  prevWay = pick.w.id
  samples.push({ km: k, id: pick.w.id, tags: pick.w.tags })
}

let runs = []
for (const s of samples) {
  const last = runs[runs.length - 1]
  if (last && last.id === s.id) last.samples.push(s)
  else runs.push({ id: s.id, samples: [s] })
}
// Bỏ đoạn ngắn (< 3 mẫu = 12 m) và gán lại cho đoạn trước.
for (let i = 0; i < runs.length; i += 1) {
  if (runs[i].samples.length < 3) {
    const target = i > 0 ? runs[i - 1] : runs[i + 1]
    if (target) { target.samples.push(...runs[i].samples); runs[i] = null }
  }
}
runs = runs.filter(Boolean)
runs.forEach((r) => r.samples.sort((a, b) => a.km - b.km))
// Bỏ đoạn lạc đường ngắn nằm giữa hai đoạn cùng way (hoặc cùng đường cao tốc).
const cleaned = []
for (let i = 0; i < runs.length; i += 1) {
  const r = runs[i]
  const prev = runs[i - 1]
  const next = runs[i + 1]
  const lenKm = r.samples[r.samples.length - 1].km - r.samples[0].km
  const sameWay = prev && next && prev.id === next.id && lenKm < 0.15
  const roadClass = r.samples[0].tags?.highway
  const highwayIsland = prev && next && lenKm < 0.02 && roadClass !== 'motorway' && prev.samples[0].tags?.highway === 'motorway' && next.samples[0].tags?.highway === 'motorway'
  if (sameWay || highwayIsland) {
    const target = prev || next
    target.samples.push(...r.samples)
    target.samples.sort((a, b) => a.km - b.km)
  } else cleaned.push(r)
}
cleaned.forEach((r, i) => {
  r.from = i === 0 ? 0 : r.samples[0].km
  r.to = i === cleaned.length - 1 ? TOTAL_KM : cleaned[i + 1].samples[0].km
  r.tags = r.samples[0].tags
})

// 5. Dựng đoạn giới hạn tốc độ
const r3 = (v) => Math.round(v * 1000) / 1000
const speed = (v) => (/^\d+$/.test(v ?? '') ? Number(v) : null)

function roadName(tags) {
  if (tags.highway === 'motorway') return 'Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)'
  if (tags.highway === 'motorway_link') return tags.name && !/^Đi /.test(tags.name) ? `Nhánh ra ${tags.name}` : 'Nhánh vào cao tốc'
  if (tags.name) return tags.name
  if (tags.highway.endsWith('_link')) return 'Nhánh nối'
  if (tags.highway === 'residential') return 'Đường dân sinh'
  if (tags.highway === 'service') return 'Đường nội bộ'
  return 'Đường không tên'
}

function limitInfo(tags) {
  const max = speed(tags.maxspeed)
  const min = speed(tags.minspeed)
  if (max != null) {
    const conflict = min != null && max < min
    return {
      limit: max,
      minLimit: min != null && !conflict ? min : null,
      source: 'OSM',
      maxTag: tags.maxspeed,
      minTag: conflict ? null : tags.minspeed,
      conflict: conflict ? `OSM gắn maxspeed=${tags.maxspeed} và minspeed=${tags.minspeed} (mâu thuẫn); dùng maxspeed=${tags.maxspeed} làm giới hạn.` : ''
    }
  }
  const limit = tags.highway === 'motorway' ? 100 : 50
  return { limit, minLimit: null, source: 'Mặc định', maxTag: null, minTag: null, conflict: '' }
}

const shortRoad = (name) => name.replace(/^Đường (?!tỉnh\b)/, '')

// Tên đường cho đoạn "Mặc định" đã gộp nhiều đường: 1 tên giữ nguyên, 2–4 tên nối bằng "–",
// nhiều hơn thì ghi đường đầu → đường cuối. Bỏ tên có số thứ tự nếu đã có tên gốc (vd. "X 1").
function mergedRoad(names) {
  const uniq = [...new Set(names)]
  if (uniq.length === 1) return uniq[0]
  const short = uniq.map(shortRoad)
  const filtered = short.filter((n) => !(/\s\d+$/.test(n) && short.includes(n.replace(/\s\d+$/, ''))))
  if (filtered.length === 1) return filtered[0]
  if (filtered.length <= 4) return filtered.join(' – ')
  return `${filtered[0]} → ${filtered[filtered.length - 1]}`
}

// Gom các đoạn liền nhau cùng giới hạn, minLimit và nguồn. Riêng đoạn "Mặc định" gộp qua cả
// tên đường để bảng dễ đọc; đoạn OSM chỉ gộp khi cùng tên đường.
const grouped = []
for (const r of cleaned) {
  const info = limitInfo(r.tags)
  const road = roadName(r.tags)
  const seg = { road, roads: [road], ...info, ways: [r.id], from: r.from, to: r.to, ignored: [] }
  const last = grouped[grouped.length - 1]
  const canMerge = last && last.limit === seg.limit && last.minLimit === seg.minLimit && last.source === seg.source && (seg.source === 'Mặc định' || last.road === seg.road)
  if (canMerge) {
    last.to = seg.to
    last.roads.push(road)
    if (!last.ways.includes(r.id)) last.ways.push(r.id)
    if (seg.conflict) last.conflict = seg.conflict
  } else grouped.push(seg)
}

// Đoạn cao tốc rất ngắn (< 150 m) gắn maxspeed thấp hơn hẳn hai đoạn liền kề (đều cùng mức cao hơn)
// được coi là bất thường: dùng giới hạn của hai đoạn bên cạnh và ghi rõ lý do, để mô phỏng không
// phải giảm 100 → 50 → 100 liên tục.
for (let i = 1; i < grouped.length - 1; i += 1) {
  const g = grouped[i]
  const prev = grouped[i - 1]
  const next = grouped[i + 1]
  const lenKm = g.to - g.from
  if (g.source === 'OSM' && prev.source === 'OSM' && next.source === 'OSM' && prev.limit === next.limit && g.limit < prev.limit && g.limit < next.limit && lenKm < 0.15) {
    g.ignored.push(`Bỏ qua OSM ${g.ways.map((id) => `way ${id}`).join(', ')}: maxspeed=${g.limit} trên đoạn ${Math.round(lenKm * 1000)} m giữa hai đoạn ${prev.limit} km/h.`)
    g.limit = prev.limit
    g.minLimit = prev.minLimit
    g.road = prev.road
  }
}

const merged = []
for (const g of grouped) {
  const last = merged[merged.length - 1]
  const canMerge = last && last.limit === g.limit && last.minLimit === g.minLimit && last.source === g.source && (g.source === 'Mặc định' || last.road === g.road)
  if (canMerge) {
    last.to = g.to
    last.roads.push(...g.roads)
    for (const id of g.ways) if (!last.ways.includes(id)) last.ways.push(id)
    last.ignored.push(...g.ignored)
  } else {
    merged.push({ ...g, roads: [...g.roads], ways: [...g.ways], ignored: [...g.ignored] })
  }
}
const ignoredAll = merged.flatMap((g) => g.ignored)

const runAt = (km) => cleaned.find((r) => km + 1e-6 >= r.from && km + 1e-6 < r.to) ?? cleaned[cleaned.length - 1]
const roadAt = (km) => roadName(runAt(km).tags)

const segments = merged.map((g, i) => {
  const fromKm = i === 0 ? 0 : r3(g.from)
  const toKm = i === merged.length - 1 ? r3(TOTAL_KM) : r3(g.to)
  const wayText = g.ways.map((id) => `way ${id}`).join(', ')
  const baseNote = g.source === 'OSM'
    ? `OSM ${wayText}: maxspeed=${g.maxTag}${g.minTag ? `, minspeed=${g.minTag}` : ''}.${g.conflict ? ` ${g.conflict}` : ''}`
    : `OSM thiếu maxspeed (${wayText}); dùng mức mặc định ${g.limit} km/h${g.limit === 100 ? ' cho đường cao tốc' : ''}.`
  const seg = {
    id: `sg-${String(i + 1).padStart(2, '0')}`,
    road: g.source === 'Mặc định' && g.roads.length > 1 ? mergedRoad(g.roads) : g.road,
    fromKm,
    toKm,
    limit: g.limit,
    ...(g.minLimit != null ? { minLimit: g.minLimit } : {}),
    source: g.source,
    note: baseNote + (g.ignored.length ? ` ${g.ignored.join(' ')}` : ''),
    osm: g.ways
  }
  return seg
})

// 6. Biển báo: biển tốc độ tại điểm đổi giới hạn + biển cấm suy ra từ thẻ OSM
const signs = []
let n = 0
for (let i = 1; i < segments.length; i += 1) {
  const seg = segments[i]
  const prev = segments[i - 1]
  if (seg.limit === prev.limit) continue
  n += 1
  const km = seg.fromKm
  signs.push({
    id: `sg-s${String(n).padStart(2, '0')}`,
    km,
    coords: atKm(km),
    type: 'speed',
    value: seg.limit,
    title: `Tốc độ ${seg.limit} km/h`,
    road: roadAt(km),
    note: seg.source === 'OSM'
      ? `Bắt đầu đoạn maxspeed=${seg.limit}${seg.minLimit ? `, minspeed=${seg.minLimit}` : ''} theo OSM (chi tiết way ở bảng giới hạn tốc độ).`
      : `Bắt đầu đoạn ${seg.limit} km/h theo mức mặc định (OSM thiếu maxspeed).`,
    source: seg.source
  })
}

for (const tag of ['motorcycle', 'overtaking']) {
  const first = cleaned.find((r) => r.tags[tag] === 'no')
  if (!first) continue
  const km = r3(first.from)
  if (tag === 'motorcycle') {
    n += 1
    signs.push({
      id: `sg-s${String(n).padStart(2, '0')}`,
      km,
      coords: atKm(km),
      type: 'no_motorbike',
      title: 'Cấm xe máy',
      road: roadName(first.tags),
      note: `OSM way ${first.id}: motorcycle=no.`,
      source: 'OSM'
    })
  } else {
    n += 1
    signs.push({
      id: `sg-s${String(n).padStart(2, '0')}`,
      km,
      coords: atKm(km),
      type: 'no_overtaking',
      title: 'Cấm vượt',
      road: roadName(first.tags),
      note: `OSM way ${first.id}: overtaking=no.`,
      source: 'OSM'
    })
  }
}
signs.sort((a, b) => a.km - b.km).forEach((s, i) => { s.id = `sg-s${String(i + 1).padStart(2, '0')}` })

// 7. Đèn tín hiệu: node highway=traffic_signals theo hướng tuyến (bỏ node gắn hướng ngược)
const sigNodes = []
for (const node of nodes.values()) {
  const t = node.tags
  if (t.highway !== 'traffic_signals' || t['traffic_signals:direction'] === 'backward') continue
  const p = project(node.lon, node.lat)
  if (p.d <= 20) sigNodes.push({ km: p.km, d: p.d, coords: [node.lon, node.lat], id: node.id })
}
sigNodes.sort((a, b) => a.km - b.km)
const signals = []
for (const s of sigNodes) {
  const last = signals[signals.length - 1]
  if (last && s.km - last.km < 0.04) {
    if (s.d < last.d) { last.d = s.d; last.coords = s.coords }
    continue
  }
  signals.push({ km: r3(s.km), coords: s.coords, d: s.d })
}
signals.forEach((s) => {
  s.road = roadAt(s.km)
  delete s.d
})

// 8. Chỉ dẫn làn: chỉ dùng turn:lanes thật của OSM (bỏ qua thẻ sai số làn)
async function fetchSteps() {
  const a = SIM_ROUTE.coords[0]
  const b = SIM_ROUTE.coords[SIM_ROUTE.coords.length - 1]
  const url = `https://router.project-osrm.org/route/v1/driving/${a[0]},${a[1]};${b[0]},${b[1]}?overview=false&steps=true`
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    const data = await res.json()
    let km = 0
    const steps = []
    for (const leg of data.routes?.[0]?.legs ?? []) {
      for (const s of leg.steps) {
        steps.push({ from: km / 1000, to: (km + s.distance) / 1000, type: s.maneuver.type, modifier: s.maneuver.modifier, name: s.name || '', ref: s.ref || '' })
        km += s.distance
      }
    }
    return steps
  } catch {
    return []
  }
}
const steps = await fetchSteps()
const MOD_LABEL = { right: 'Rẽ phải', left: 'Rẽ trái', 'slight right': 'Rẽ nhẹ phải', 'slight left': 'Rẽ nhẹ trái', straight: 'Đi thẳng' }
const laneEntries = []
const skippedLanes = []
for (const r of cleaned) {
  const val = r.tags['turn:lanes']
  if (!val) continue
  const laneCount = Number(r.tags.lanes)
  const groups = val.split('|').map((g) => g.split(';').map((x) => x.trim()))
  const supported = groups.every((g) => g.every((d) => ['left', 'through', 'right', 'straight'].includes(d)))
  if (!supported || groups.length !== laneCount) {
    skippedLanes.push(`way ${r.id} (km ${r3(r.from)}: lanes=${r.tags.lanes}, turn:lanes=${val})`)
    continue
  }
  const from = r3(r.from)
  const step = steps.find((s) => s.from > from + 0.02 && s.type === 'turn') || steps.find((s) => s.from > from + 0.02)
  const modifier = step?.modifier ?? 'right'
  const turnDir = modifier.includes('right') ? 'right' : modifier.includes('left') ? 'left' : 'straight'
  const dirLabel = modifier.includes('right') ? 'phải' : modifier.includes('left') ? 'trái' : 'thẳng'
  const target = step?.name || 'đường phía trước'
  const lanes = groups.map((g) => g.map((d) => (d === 'through' ? 'straight' : d)))
  const active = lanes.reduce((idx, l, i) => (l.includes(turnDir) ? i : idx), -1)
  const title = `${MOD_LABEL[modifier] ?? 'Đi thẳng'} vào ${target}`
  const entry = {
    km: from,
    title,
    lanes: lanes.map((dirs, i) => ({ dirs, ...(i === active ? { active: true } : {}) })),
    note: `OSM way ${r.id}: lanes=${laneCount}, turn:lanes=${val}. Làn ${active + 1} (bên ${dirLabel}) là làn nên đi.`,
    source: 'OSM',
    osm: [r.id],
    _sig: `${title}|${JSON.stringify(lanes)}`
  }
  const last = laneEntries[laneEntries.length - 1]
  if (last && last._sig === entry._sig && entry.km - last.km < 0.5) {
    // Cùng một điểm rẽ, OSM gắn turn:lanes ở nhiều way liên tiếp: giữ mốc gần điểm rẽ nhất.
    laneEntries[laneEntries.length - 1] = entry
  } else laneEntries.push(entry)
}
const lanes = laneEntries.map(({ _sig, ...e }) => e)

// 9. Ghi file dữ liệu
const osmCount = segments.filter((s) => s.source === 'OSM').length
const defaultCount = segments.length - osmCount
const note = [
  `Tuyến đường: OSRM công khai (${TOTAL_KM.toFixed(1).replace('.', ',')} km, ${SIM_ROUTE.osrmMinutes.toFixed(1).replace('.', ',')} phút tham chiếu).`,
  `Giới hạn tốc độ, biển báo, đèn tín hiệu và chỉ dẫn làn: lấy từ OpenStreetMap qua API OSM ngày ${today}.`,
  `${osmCount} đoạn có maxspeed thật từ OSM; ${defaultCount} đoạn OSM thiếu maxspeed nên dùng mức mặc định (50 km/h, riêng đường cao tốc 100 km/h) và được ghi nguồn "Mặc định".`,
  `Biển tốc độ được suy ra tại điểm đổi giới hạn; biển cấm xe máy và cấm vượt lấy từ thẻ motorcycle=no, overtaking=no.`,
  lanes.length
    ? `Chỉ dẫn làn: ${lanes.length} điểm rẽ có turn:lanes trong OSM.`
    : 'Chỉ dẫn làn: OSM không có turn:lanes hợp lệ trên cung đường này.',
  ignoredAll.length ? `Đoạn cao tốc ngắn gắn maxspeed thấp bất thường: ${ignoredAll.join(' ')}` : '',
  skippedLanes.length ? `Bỏ qua turn:lanes sai số làn: ${skippedLanes.join('; ')}.` : '',
  'Các node traffic_sign=yes trên cao tốc không ghi loại biển nên không dùng làm cảnh báo. Đây là dữ liệu OSM tại ngày truy vấn, không phải danh mục biển báo chính thức.'
].filter(Boolean).join(' ')

const out = `// TỆP TỰ ĐỘNG TẠO bởi scripts/lay-du-lieu-osm.mjs — không sửa tay.
// Nguồn: OpenStreetMap (ODbL) qua API OSM, truy vấn ngày ${today}; tuyến OSRM công khai.
// Chạy lại: npm run osm

export const SIM_OSM = ${JSON.stringify({ segments, signs, signals, lanes, note }, null, 2)}
`
writeFileSync(new URL('../src/data/simulation-osm.js', import.meta.url), out)

console.log(`Đã ghi src/data/simulation-osm.js: ${segments.length} đoạn (${osmCount} OSM, ${defaultCount} mặc định), ${signs.length} biển, ${signals.length} đèn, ${lanes.length} điểm làn.`)
console.log(`Khoảng cách xa nhất từ tuyến tới way OSM: ${worst.toFixed(1)} m.`)
console.log(note)
