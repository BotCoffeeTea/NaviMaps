// Dữ liệu mô phỏng test: Phường Bắc Giang → Phường Kinh Bắc (TP Bắc Ninh).
// Tuyến đường lấy từ OSRM công khai. Giới hạn tốc độ, biển báo, đèn tín hiệu và
// chỉ dẫn làn lấy từ OpenStreetMap thật (xem src/data/simulation-osm.js, tạo bởi
// scripts/lay-du-lieu-osm.mjs). Đoạn OSM thiếu maxspeed dùng mức mặc định, ghi rõ nguồn.
// Bộ máy mô phỏng dùng chung cho cả tuyến cố định này và tuyến toàn quốc
// (xem src/data/nationalRoute.js, hàm createSimRunner).

import { haversine } from './traffic.js'
import { SIM_OSM } from './simulation-osm.js'

export const SIM_ROUTE = {
  id: 'sim-bac-giang-kinh-bac',
  name: 'Phường Bắc Giang → Phường Kinh Bắc',
  start: {
    short: 'Bắc Giang',
    ward: 'Phường Bắc Giang',
    place: 'UBND phường Bắc Giang',
    address: 'Số 10, đường Hoàng Văn Thụ',
    coords: [106.20385, 21.27679]
  },
  end: {
    short: 'Kinh Bắc',
    ward: 'Phường Kinh Bắc',
    place: 'UBND phường Kinh Bắc',
    address: 'Số 10, đường Phù Đổng Thiên Vương',
    coords: [106.07623, 21.18602]
  },
  osrmMinutes: 20.6,
  coords: [
    [106.20385, 21.27679], [106.20324, 21.27647], [106.20367, 21.27580], [106.20183, 21.27508], [106.20265, 21.27387],
    [106.20525, 21.26956], [106.20575, 21.26886], [106.20575, 21.26865], [106.20561, 21.26836], [106.20020, 21.26465],
    [106.18068, 21.25167], [106.17860, 21.25051], [106.17621, 21.24947], [106.17337, 21.24858], [106.17126, 21.24816],
    [106.16975, 21.24797], [106.16812, 21.24788], [106.16642, 21.24787], [106.16507, 21.24795], [106.16250, 21.24832],
    [106.15247, 21.25046], [106.15054, 21.25082], [106.14847, 21.25111], [106.14665, 21.25129], [106.14445, 21.25139],
    [106.14238, 21.25137], [106.14055, 21.25126], [106.13679, 21.25079], [106.13428, 21.25025], [106.13100, 21.24940],
    [106.12972, 21.24924], [106.12563, 21.24728], [106.12208, 21.24528], [106.12180, 21.24545], [106.12069, 21.24440],
    [106.11717, 21.24162], [106.11445, 21.23897], [106.11280, 21.23707], [106.11092, 21.23447], [106.10952, 21.23268],
    [106.10789, 21.22957], [106.10681, 21.22684], [106.10627, 21.22570], [106.10618, 21.22534], [106.10636, 21.22500],
    [106.10634, 21.22477], [106.10516, 21.22090], [106.10380, 21.22009], [106.10307, 21.21977], [106.10144, 21.21961],
    [106.10101, 21.21963], [106.10045, 21.21978], [106.09585, 21.21339], [106.09491, 21.21202], [106.09423, 21.21019],
    [106.09035, 21.20237], [106.08996, 21.20118], [106.08882, 21.19943], [106.08743, 21.19669], [106.08717, 21.19656],
    [106.08432, 21.19604], [106.08256, 21.19526], [106.08197, 21.19488], [106.08072, 21.19370], [106.08052, 21.19366],
    [106.08006, 21.19315], [106.08005, 21.19296], [106.07997, 21.19287], [106.07897, 21.19186], [106.07725, 21.19102],
    [106.07495, 21.18976], [106.07589, 21.18826], [106.07669, 21.18757], [106.07586, 21.18658], [106.07605, 21.18644],
    [106.07585, 21.18617], [106.07598, 21.18602], [106.07623, 21.18602]
  ],
  segments: SIM_OSM.segments,
  signs: SIM_OSM.signs,
  signals: SIM_OSM.signals,
  lanes: SIM_OSM.lanes,
  note: SIM_OSM.note
}

// Tốc độ mô phỏng tăng/giảm dần để không vượt giới hạn (m/s²).
const ACCEL = 1.4
const DECEL = 1.8
const DT = 1 // giây
export const SIM_TIME_SCALE = 36 // 1 giây thực = 36 giây mô phỏng

const rad = (d) => (d * Math.PI) / 180

function bearing(a, b) {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]))
  const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]))
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360
}

function findSample(samples, tSec) {
  let lo = 0
  let hi = samples.length - 1
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1
    if (samples[mid].t <= tSec) lo = mid
    else hi = mid
  }
  return [samples[lo], samples[hi]]
}

// Dựng bộ chạy mô phỏng cho một tuyến bất kỳ: { coords, segments, signs, lanes }.
// Trả về { run, stateAt } để bản đồ và HUD dùng chung.
export function createSimRunner(route) {
  const coords = route.coords
  const cum = [0]
  for (let i = 1; i < coords.length; i += 1) {
    cum.push(cum[i - 1] + haversine(coords[i - 1], coords[i]))
  }
  const TOTAL_M = cum[cum.length - 1]
  const distanceKm = TOTAL_M / 1000
  const segs = route.segments
  const signs = route.signs ?? []
  const lanes = route.lanes ?? []

  // Vị trí và hướng tại km trên cung đường (nội suy tuyến tính).
  function pointAt(km) {
    const target = Math.max(0, Math.min(TOTAL_M, km * 1000))
    let lo = 0
    let hi = cum.length - 1
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1
      if (cum[mid] <= target) lo = mid
      else hi = mid
    }
    const a = coords[lo]
    const b = coords[hi]
    const span = cum[hi] - cum[lo] || 1
    const f = Math.max(0, Math.min(1, (target - cum[lo]) / span))
    return {
      coords: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
      bearing: bearing(a, b)
    }
  }

  function segmentAt(km) {
    for (let i = 0; i < segs.length; i += 1) {
      if (km >= segs[i].fromKm && km < segs[i].toKm) return i
    }
    return segs.length - 1
  }

  // Chạy mô phỏng một lần (bước 1 giây) và trả về mốc thời gian, thống kê.
  function computeRun() {
    const samples = [{ t: 0, km: 0, speed: 0 }]
    let t = 0
    let km = 0
    let v = 0 // m/s
    let brakingFor = -1 // chỉ số đoạn đang giảm tốc tới giới hạn thấp hơn

    while (km < distanceKm - 0.0005) {
      const idx = segmentAt(km)
      const seg = segs[idx]
      let target = seg.limit / 3.6
      if (brakingFor !== idx) brakingFor = -1
      // Chuẩn bị giảm tốc trước khi vào đoạn có giới hạn thấp hơn; đã bắt đầu giảm thì giữ tới đoạn đó.
      const next = segs[idx + 1]
      if (next && next.limit < seg.limit) {
        const remaining = (next.fromKm - km) * 1000
        const vNext = next.limit / 3.6
        const brakeDist = (v * v - vNext * vNext) / (2 * DECEL)
        if (brakingFor === idx || (v > vNext && remaining <= brakeDist + v * DT)) brakingFor = idx
        if (brakingFor === idx) target = vNext
      }
      if (v < target) v = Math.min(target, v + ACCEL * DT)
      else if (v > target) v = Math.max(target, v - DECEL * DT)

      const nextKm = Math.min(distanceKm, km + (v * DT) / 1000)
      // Đoạn rất ngắn (vài chục mét) có thể khiến bước 1 giây vượt nhẹ giới hạn mới:
      // khi vừa chạm đoạn giới hạn thấp hơn thì hạ tốc độ về đúng giới hạn đó.
      if (nextKm > km && nextKm < distanceKm) {
        const entered = segs[segmentAt(nextKm)]
        if (entered && entered.limit < seg.limit) v = Math.min(v, entered.limit / 3.6)
      }
      km = nextKm
      t += DT
      const atEnd = km >= distanceKm - 0.0005
      samples.push({ t, km: atEnd ? distanceKm : km, speed: atEnd ? 0 : v * 3.6 })
    }

    const totalSec = t
    const crossTime = (kmMark) => {
      if (kmMark <= 0) return 0
      for (let i = 1; i < samples.length; i += 1) {
        if (samples[i].km >= kmMark) {
          const a = samples[i - 1]
          const b = samples[i]
          const span = b.km - a.km || 1
          return a.t + ((kmMark - a.km) / span) * (b.t - a.t)
        }
      }
      return totalSec
    }
    const segments = segs.map((seg) => {
      const span = Math.max(1, crossTime(seg.toKm) - crossTime(seg.fromKm))
      return { ...seg, timeSec: span, avgKmh: ((seg.toKm - seg.fromKm) / (span / 3600)) }
    })
    const topKmh = samples.reduce((m, s) => Math.max(m, s.speed), 0)

    return {
      samples,
      totalSec,
      totalKm: distanceKm,
      avgKmh: distanceKm / (totalSec / 3600),
      topKmh,
      segments
    }
  }

  const run = computeRun()

  // Trạng thái mô phỏng tại thời điểm tSec (km, tốc độ, giới hạn, biển kế tiếp...).
  function stateAt(tSec) {
    const tt = Math.max(0, Math.min(run.totalSec, tSec))
    const [a, b] = findSample(run.samples, tt)
    const span = b.t - a.t || 1
    const f = Math.max(0, Math.min(1, (tt - a.t) / span))
    const km = a.km + (b.km - a.km) * f
    const speed = a.speed + (b.speed - a.speed) * f
    const idx = segmentAt(km)
    const seg = segs[idx]
    const nextSign = signs.find((s) => s.km > km + 0.015) ?? null
    const nextLane = lanes.find((l) => l.km > km + 0.02) ?? null
    const point = pointAt(km)
    return {
      km,
      speed,
      limit: seg.limit,
      road: seg.road,
      progress: km / run.totalKm,
      remainingSec: Math.max(0, run.totalSec - tt),
      coords: point.coords,
      bearing: point.bearing,
      nextSign: nextSign ? { ...nextSign, remaining: (nextSign.km - km) * 1000 } : null,
      lane: nextLane ? { ...nextLane, remaining: (nextLane.km - km) * 1000 } : null
    }
  }

  return { run, stateAt }
}

let demoRunner = null
function getDemoRunner() {
  if (!demoRunner) demoRunner = createSimRunner(SIM_ROUTE)
  return demoRunner
}

// Tương thích với báo cáo mô phỏng cố định và MapCanvas cũ.
export function getSimulationRun() {
  return getDemoRunner().run
}

export function simStateAt(tSec) {
  return getDemoRunner().stateAt(tSec)
}
