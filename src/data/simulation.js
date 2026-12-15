// Dữ liệu mô phỏng test: Phường Bắc Giang → Phường Kinh Bắc (TP Bắc Ninh).
// Tuyến đường lấy từ OSRM công khai; giới hạn tốc độ tham chiếu thẻ maxspeed
// của OpenStreetMap (truy vấn ngày 15/12/2026). Đoạn OSM không gắn maxspeed
// dùng mức mô phỏng và được ghi rõ ở trường source.

import { haversine } from './traffic.js'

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
  segments: [
    {
      id: 'sg-01', road: 'Ngô Văn Cảnh – Lê Lợi – Hùng Vương', fromKm: 0, toKm: 1.2, limit: 50,
      source: 'Mặc định đô thị',
      note: 'Trong khu đông dân cư (phường Bắc Giang); OSM không gắn maxspeed. Mức 50 km/h theo Thông tư 38/2024.'
    },
    {
      id: 'sg-02', road: 'Nhánh vào cao tốc', fromKm: 1.2, toKm: 1.66, limit: 60,
      source: 'OSM', note: 'maxspeed=60 trên nhánh vào (motorway_link).'
    },
    {
      id: 'sg-03', road: 'Cao tốc Hà Nội – Bắc Giang (CT.01/QL1)', fromKm: 1.66, toKm: 9.7, limit: 100, minLimit: 60,
      source: 'OSM', note: 'maxspeed=100, minspeed=60; cấm xe máy và cấm vượt; có cầu Xương Giang.'
    },
    {
      id: 'sg-04', road: 'Nhánh ra Quốc lộ 37', fromKm: 9.7, toKm: 9.87, limit: 50,
      source: 'Mô phỏng', note: 'OSM không gắn maxspeed; đặt 50 km/h cho nhánh ra.'
    },
    {
      id: 'sg-05', road: 'Đường tỉnh 398C', fromKm: 9.87, toKm: 14.1, limit: 60,
      source: 'Mô phỏng', note: 'OSM không gắn maxspeed; đặt 60 km/h cho đường tỉnh.'
    },
    {
      id: 'sg-06', road: 'Đường dân sinh', fromKm: 14.1, toKm: 14.62, limit: 40,
      source: 'Mô phỏng', note: 'Đoạn residential không tên; đặt 40 km/h.'
    },
    {
      id: 'sg-07', road: 'Thân Công Tài – ĐT.295B – Cầu Thị Cầu', fromKm: 14.62, toKm: 16.83, limit: 50,
      source: 'Mặc định đô thị',
      note: 'Vào phường Kinh Bắc; OSM không gắn maxspeed. Mức 50 km/h theo Thông tư 38/2024.'
    },
    {
      id: 'sg-08', road: 'Lý Thường Kiệt – Ngô Gia Tự', fromKm: 16.83, toKm: 19.06, limit: 50,
      source: 'Mặc định đô thị',
      note: 'Trục chính đô thị Bắc Ninh; OSM không gắn maxspeed. Có đèn tín hiệu tại km 18,39 và 19,06.'
    },
    {
      id: 'sg-09', road: 'Kinh Dương Vương', fromKm: 19.06, toKm: 19.39, limit: 50,
      source: 'Mô phỏng', note: 'OSM không gắn maxspeed; có đèn tín hiệu tại km 19,39.'
    },
    {
      id: 'sg-10', road: 'Hai Bà Trưng – Phù Đổng Thiên Vương', fromKm: 19.39, toKm: 19.64, limit: 50,
      source: 'OSM', note: 'maxspeed=50 trên đường Hai Bà Trưng; rẽ vào UBND phường Kinh Bắc.'
    }
  ],
  signs: [
    {
      id: 'sg-s01', km: 0.2, coords: [106.20330, 21.27565], type: 'speed', value: 50,
      title: 'Tốc độ 50 km/h', road: 'Lê Lợi', note: 'Bắt đầu khu đô thị phường Bắc Giang', source: 'Mô phỏng'
    },
    {
      id: 'sg-s02', km: 1.45, coords: [106.20390, 21.26715], type: 'speed', value: 60,
      title: 'Tốc độ 60 km/h', road: 'Nhánh vào cao tốc', note: 'Giới hạn trên nhánh vào', source: 'OSM'
    },
    {
      id: 'sg-s03', km: 1.62, coords: [106.20258, 21.26624], type: 'speed', value: 100,
      title: 'Tốc độ 100 km/h', road: 'Cao tốc Hà Nội – Bắc Giang', note: 'Tối đa 100 km/h, tối thiểu 60 km/h', source: 'OSM'
    },
    {
      id: 'sg-s04', km: 1.66, coords: [106.20230, 21.26603], type: 'no_motorbike',
      title: 'Cấm xe máy', road: 'Cao tốc Hà Nội – Bắc Giang', note: 'Cấm xe máy trên cao tốc', source: 'OSM'
    },
    {
      id: 'sg-s05', km: 1.75, coords: [106.20156, 21.26556], type: 'no_overtaking',
      title: 'Cấm vượt', road: 'Cao tốc Hà Nội – Bắc Giang', note: 'Cấm vượt trên cao tốc', source: 'OSM'
    },
    {
      id: 'sg-s06', km: 9.74, coords: [106.13064, 21.24937], type: 'speed', value: 50,
      title: 'Tốc độ 50 km/h', road: 'Nhánh ra Quốc lộ 37', note: 'Giảm tốc khi ra khỏi cao tốc', source: 'Mô phỏng'
    },
    {
      id: 'sg-s07', km: 9.9, coords: [106.12917, 21.24901], type: 'speed', value: 60,
      title: 'Tốc độ 60 km/h', road: 'Đường tỉnh 398C', note: 'Mức mô phỏng cho đường tỉnh', source: 'Mô phỏng'
    },
    {
      id: 'sg-s08', km: 14.15, coords: [106.10476, 21.22065], type: 'speed', value: 40,
      title: 'Tốc độ 40 km/h', road: 'Đường dân sinh', note: 'Đoạn dân sinh hẹp', source: 'Mô phỏng'
    },
    {
      id: 'sg-s09', km: 14.65, coords: [106.10032, 21.21962], type: 'speed', value: 50,
      title: 'Tốc độ 50 km/h', road: 'Thân Công Tài – ĐT.295B', note: 'Vào khu đô thị phường Kinh Bắc', source: 'Mô phỏng'
    },
    {
      id: 'sg-s10', km: 19.45, coords: [106.07642, 21.18724], type: 'speed', value: 50,
      title: 'Tốc độ 50 km/h', road: 'Hai Bà Trưng', note: 'Đoạn cuối tới UBND phường Kinh Bắc', source: 'OSM'
    }
  ],
  signals: [
    { km: 18.39, road: 'Lý Thường Kiệt', coords: [106.08028, 21.19340] },
    { km: 19.06, road: 'Ngô Gia Tự', coords: [106.07524, 21.18993] },
    { km: 19.39, road: 'Kinh Dương Vương', coords: [106.07669, 21.18757] }
  ],
  // Chỉ dẫn làn tự thiết kế cho các điểm rẽ trên tuyến mô phỏng. OSM đoạn này
  // không có thẻ turn:lanes nên toàn bộ là dữ liệu mô phỏng, không phải dữ liệu OSM.
  lanes: [
    {
      km: 1.18, title: 'Rẽ phải vào nhánh cao tốc',
      lanes: [{ dir: 'straight' }, { dir: 'right', active: true }],
      note: 'Chuyển sang làn phải từ km 0,6 để vào nhánh cao tốc.'
    },
    {
      km: 9.68, title: 'Rẽ phải ra Quốc lộ 37',
      lanes: [{ dir: 'straight' }, { dir: 'right', active: true }],
      note: 'Giảm tốc còn 50 km/h khi vào nhánh ra.'
    },
    {
      km: 14.58, title: 'Rẽ trái vào Thân Công Tài',
      lanes: [{ dir: 'left', active: true }, { dir: 'straight' }],
      note: 'Qua đoạn đường dân sinh hẹp, rẽ trái tại ngã ba.'
    },
    {
      km: 19.05, title: 'Rẽ trái vào Ngô Gia Tự',
      lanes: [{ dir: 'left', active: true }, { dir: 'straight' }, { dir: 'right' }],
      note: 'Rẽ trái tại nút giao có đèn tín hiệu.'
    },
    {
      km: 19.38, title: 'Rẽ phải vào Phù Đổng Thiên Vương',
      lanes: [{ dir: 'left' }, { dir: 'straight' }, { dir: 'right', active: true }],
      note: 'Rẽ phải rồi đi thẳng tới UBND phường Kinh Bắc.'
    }
  ],
  note:
    'Tuyến đường: OSRM công khai (19,6 km, 20,6 phút tham chiếu). Giới hạn tốc độ: thẻ maxspeed của OpenStreetMap '
    + '(100 km/h và tối thiểu 60 km/h trên cao tốc; 60 km/h nhánh vào; 50 km/h đường Hai Bà Trưng). '
    + 'Những đoạn OSM không ghi maxspeed được đặt mức mô phỏng hoặc mức mặc định đô thị theo Thông tư 38/2024/TT-BGTVT. '
    + 'Đèn tín hiệu: nút OSM gắn highway=traffic_signals. Đây là dữ liệu mẫu cho mô phỏng, không phải danh mục biển báo chính thức.'
}

// Tốc độ mô phỏng tăng/giảm dần để không vượt giới hạn (m/s²).
const ACCEL = 1.4
const DECEL = 1.8
const DT = 1 // giây
export const SIM_TIME_SCALE = 36 // 1 giây thực = 36 giây mô phỏng

const rad = (d) => (d * Math.PI) / 180
const cum = [0]
for (let i = 1; i < SIM_ROUTE.coords.length; i += 1) {
  cum.push(cum[i - 1] + haversine(SIM_ROUTE.coords[i - 1], SIM_ROUTE.coords[i]))
}
const TOTAL_M = cum[cum.length - 1]

function bearing(a, b) {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]))
  const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]))
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360
}

// Vị trí và hướng tại km trên cung đường (nội suy tuyến tính).
function simPointAt(km) {
  const target = Math.max(0, Math.min(TOTAL_M, km * 1000))
  let lo = 0
  let hi = cum.length - 1
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1
    if (cum[mid] <= target) lo = mid
    else hi = mid
  }
  const a = SIM_ROUTE.coords[lo]
  const b = SIM_ROUTE.coords[hi]
  const span = cum[hi] - cum[lo] || 1
  const f = Math.max(0, Math.min(1, (target - cum[lo]) / span))
  return {
    coords: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
    bearing: bearing(a, b)
  }
}

function simSegmentAt(km) {
  const segs = SIM_ROUTE.segments
  for (let i = 0; i < segs.length; i += 1) {
    if (km >= segs[i].fromKm && km < segs[i].toKm) return i
  }
  return segs.length - 1
}

let cachedRun = null

// Chạy mô phỏng một lần (bước 1 giây) và trả về mốc thời gian, thống kê.
export function getSimulationRun() {
  if (cachedRun) return cachedRun
  const distanceKm = TOTAL_M / 1000
  const samples = [{ t: 0, km: 0, speed: 0 }]
  let t = 0
  let km = 0
  let v = 0 // m/s

  while (km < distanceKm - 0.0005) {
    const idx = simSegmentAt(km)
    const seg = SIM_ROUTE.segments[idx]
    let target = seg.limit / 3.6
    // Chuẩn bị giảm tốc trước khi vào đoạn có giới hạn thấp hơn.
    const next = SIM_ROUTE.segments[idx + 1]
    if (next && next.limit < seg.limit) {
      const remaining = (next.fromKm - km) * 1000
      const vNext = next.limit / 3.6
      const brakeDist = (v * v - vNext * vNext) / (2 * DECEL)
      if (remaining <= brakeDist + v * DT) target = vNext
    }
    if (v < target) v = Math.min(target, v + ACCEL * DT)
    else if (v > target) v = Math.max(target, v - DECEL * DT)

    km = Math.min(distanceKm, km + (v * DT) / 1000)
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
  const segments = SIM_ROUTE.segments.map((seg) => {
    const span = Math.max(1, crossTime(seg.toKm) - crossTime(seg.fromKm))
    return { ...seg, timeSec: span, avgKmh: ((seg.toKm - seg.fromKm) / (span / 3600)) }
  })
  const topKmh = samples.reduce((m, s) => Math.max(m, s.speed), 0)

  cachedRun = {
    samples,
    totalSec,
    totalKm: distanceKm,
    avgKmh: distanceKm / (totalSec / 3600),
    topKmh,
    segments
  }
  return cachedRun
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

// Trạng thái mô phỏng tại thời điểm tSec (km, tốc độ, giới hạn, biển kế tiếp...).
export function simStateAt(tSec) {
  const run = getSimulationRun()
  const tt = Math.max(0, Math.min(run.totalSec, tSec))
  const [a, b] = findSample(run.samples, tt)
  const span = b.t - a.t || 1
  const f = Math.max(0, Math.min(1, (tt - a.t) / span))
  const km = a.km + (b.km - a.km) * f
  const speed = a.speed + (b.speed - a.speed) * f
  const idx = simSegmentAt(km)
  const seg = SIM_ROUTE.segments[idx]
  const nextSign = SIM_ROUTE.signs.find((s) => s.km > km + 0.015) ?? null
  const nextLane = SIM_ROUTE.lanes.find((l) => l.km > km + 0.02) ?? null
  const point = simPointAt(km)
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
