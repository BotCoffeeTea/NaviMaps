// Chạy mô phỏng test cung đường Phường Bắc Giang → Phường Kinh Bắc
// và ghi báo cáo tốc độ giới hạn, biển báo ra MO-PHONG-BAC-GIANG-KINH-BAC.md.
// Dùng: npm run simulate

import { writeFileSync } from 'node:fs'
import { SIM_ROUTE, getSimulationRun } from '../src/data/simulation.js'

const n1 = (v) => v.toFixed(1).replace('.', ',')
const n0 = (v) => String(Math.round(v))
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`
const km = (v) => `${n1(v)} km`

const run = getSimulationRun()
const date = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())

const lines = []
const push = (...s) => lines.push(...s)

push(
  '# Báo cáo mô phỏng test: Phường Bắc Giang → Phường Kinh Bắc',
  '',
  `- Ngày chạy: ${date}`,
  `- Điểm đi: ${SIM_ROUTE.start.place} (${SIM_ROUTE.start.address}), ${SIM_ROUTE.start.ward}`,
  `- Điểm đến: ${SIM_ROUTE.end.place} (${SIM_ROUTE.end.address}), ${SIM_ROUTE.end.ward}`,
  `- Chiều dài cung đường: ${km(run.totalKm)}`,
  `- Thời gian mô phỏng: ${n1(run.totalSec / 60)} phút (${mmss(run.totalSec)}); OSRM tham chiếu: ${n1(SIM_ROUTE.osrmMinutes)} phút`,
  `- Tốc độ mô phỏng: trung bình ${n0(run.avgKmh)} km/h, cao nhất ${n0(run.topKmh)} km/h`,
  `- Số đoạn giới hạn tốc độ: ${SIM_ROUTE.segments.length}; số biển báo: ${SIM_ROUTE.signs.length}; số nút đèn tín hiệu: ${SIM_ROUTE.signals.length}`,
  '',
  '## 1. Tốc độ giới hạn trên cung đường',
  '',
  '| Km | Đoạn đường | Giới hạn (km/h) | Thời gian mô phỏng | Tốc độ TB mô phỏng | Nguồn | Ghi chú |',
  '| --- | --- | --- | --- | --- | --- | --- |'
)
for (const s of run.segments) {
  const limit = s.minLimit ? `${s.limit} (tối thiểu ${s.minLimit})` : `${s.limit}`
  push(`| ${n1(s.fromKm)}–${n1(s.toKm)} | ${s.road} | ${limit} | ${mmss(s.timeSec)} | ${n0(s.avgKmh)} km/h | ${s.source} | ${s.note} |`)
}

push(
  '',
  '## 2. Biển báo trên cung đường',
  '',
  '| Km | Biển báo | Vị trí / đoạn | Ghi chú | Nguồn |',
  '| --- | --- | --- | --- | --- |'
)
for (const s of SIM_ROUTE.signs) {
  push(`| ${n1(s.km)} | ${s.title} | ${s.road} | ${s.note} | ${s.source} |`)
}

push(
  '',
  '## 3. Đèn tín hiệu trên cung đường (OSM)',
  '',
  '| Km | Nút giao | Toạ độ |',
  '| --- | --- | --- |'
)
for (const s of SIM_ROUTE.signals) {
  push(`| ${n1(s.km)} | ${s.road} | ${s.coords[0].toFixed(5)}, ${s.coords[1].toFixed(5)} |`)
}

push(
  '',
  '## 4. Chỉ dẫn làn (OSM)',
  ''
)
if (SIM_ROUTE.lanes.length) {
  push('| Km | Hướng đi | Làn (trái → phải; in đậm là làn nên đi) | Nguồn | Ghi chú |', '| --- | --- | --- | --- | --- |')
  const dirName = { left: 'trái', straight: 'thẳng', right: 'phải' }
  for (const l of SIM_ROUTE.lanes) {
    const laneText = l.lanes.map((x) => (x.active ? `**${x.dirs.map((d) => dirName[d]).join('+')}**` : x.dirs.map((d) => dirName[d]).join('+'))).join(' | ')
    push(`| ${n1(l.km)} | ${l.title} | ${laneText} | ${l.source} | ${l.note} |`)
  }
} else {
  push('OpenStreetMap không có thẻ turn:lanes hợp lệ trên cung đường này.')
}

push(
  '',
  '## 5. Ghi chú dữ liệu',
  '',
  SIM_ROUTE.note,
  '',
  'Mô phỏng dùng gia tốc tối đa 1,4 m/s² và giảm tốc tối đa 1,8 m/s², chuẩn bị giảm tốc trước đoạn có giới hạn thấp hơn.',
  'Tốc độ mô phỏng không vượt giới hạn của từng đoạn. Đây là dữ liệu mẫu để kiểm thử, cần thay bằng dữ liệu chính thức khi triển khai.',
  ''
)

const out = new URL('../MO-PHONG-BAC-GIANG-KINH-BAC.md', import.meta.url)
writeFileSync(out, lines.join('\n'))

console.log(`Mô phỏng xong: ${km(run.totalKm)}, ${n1(run.totalSec / 60)} phút, TB ${n0(run.avgKmh)} km/h, cao nhất ${n0(run.topKmh)} km/h`)
console.log(`Đã ghi báo cáo: ${out.pathname}`)
