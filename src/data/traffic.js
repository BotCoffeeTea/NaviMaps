// Dữ liệu mẫu cho Hà Nội. Toạ độ gần đúng, dùng cho bản demo.
// Thay bằng API dữ liệu giao thông thật khi triển khai.

export const CITY = { name: 'Hà Nội', center: [105.8465, 21.0245], zoom: 14.6 }

export const PLACES = [
  { id: 'p-hk', name: 'Hồ Hoàn Kiếm', address: 'Quận Hoàn Kiếm', coords: [105.8521, 21.0288], zoom: 16 },
  { id: 'p-nhatlon', name: 'Nhà thờ Lớn Hà Nội', address: 'Phố Nhà Chung, Hoàn Kiếm', coords: [105.8489, 21.0288], zoom: 17 },
  { id: 'p-hotay', name: 'Hồ Tây', address: 'Quận Tây Hồ', coords: [105.8235, 21.0553], zoom: 14.8 },
  { id: 'p-lang', name: 'Lăng Chủ tịch Hồ Chí Minh', address: 'Quảng trường Ba Đình', coords: [105.8347, 21.0367], zoom: 16.5 },
  { id: 'p-ga', name: 'Ga Hà Nội', address: 'Phố Lê Duẩn, Hoàn Kiếm', coords: [105.8412, 21.0245], zoom: 17 },
  { id: 'p-noibai', name: 'Sân bay Nội Bài', address: 'Huyện Sóc Sơn', coords: [105.8042, 21.2187], zoom: 14 },
  { id: 'p-keangnam', name: 'Keangnam Landmark 72', address: 'Phạm Hùng, Nam Từ Liêm', coords: [105.7837, 21.0175], zoom: 16.5 },
  { id: 'p-times', name: 'Times City', address: 'Minh Khai, Hai Bà Trưng', coords: [105.8672, 20.9946], zoom: 16.5 },
  { id: 'p-royal', name: 'Royal City', address: 'Nguyễn Trãi, Thanh Xuân', coords: [105.8157, 21.0004], zoom: 16.5 },
  { id: 'p-giapbat', name: 'Bến xe Giáp Bát', address: 'Giải Phóng, Hoàng Mai', coords: [105.8412, 20.9755], zoom: 16 }
]

// type: speed | no_parking | no_entry | school | railway | no_motorbike | no_overtaking
//       camera_speed | camera_redlight | camera_combo
export const SIGNS = [
  {
    id: 's-01', type: 'speed', value: 50, road: 'Phố Hàng Bài', district: 'Hoàn Kiếm',
    coords: [105.8550, 21.0240], updated: '2 giờ trước',
    note: 'Giới hạn 50 km/h đoạn từ Tràng Tiền đến Hàng Bài. Camera giám sát cách 300 m về phía nam.'
  },
  {
    id: 's-02', type: 'no_parking', road: 'Phố Tràng Tiền', district: 'Hoàn Kiếm',
    coords: [105.8538, 21.0265], updated: '5 giờ trước',
    note: 'Cấm dừng, đỗ cả ngày trên tuyến Tràng Tiền. Xe vi phạm bị xử lý theo Nghị định 168.'
  },
  {
    id: 's-03', type: 'no_motorbike', road: 'Phố Đinh Tiên Hoàng', district: 'Hoàn Kiếm',
    coords: [105.8527, 21.0294], updated: '1 ngày trước',
    note: 'Cấm xe máy trong giờ cao điểm. Lối đi dành cho xe đạp và người đi bộ.'
  },
  {
    id: 's-04', type: 'school', road: 'Phố Lý Thái Tổ', district: 'Hoàn Kiếm',
    coords: [105.8554, 21.0302], updated: '3 giờ trước',
    note: 'Khu vực trường học. Giảm tốc độ dưới 30 km/h, chú ý học sinh qua đường.'
  },
  {
    id: 's-05', type: 'speed', value: 40, road: 'Phố Nguyễn Du', district: 'Hai Bà Trưng',
    coords: [105.8480, 21.0201], updated: '6 giờ trước',
    note: 'Tốc độ 40 km/h đoạn qua khu dân cư. Camera phạt nguội hoạt động 24/7.'
  },
  {
    id: 's-06', type: 'speed', value: 60, road: 'Phố Đại Cồ Việt', district: 'Hai Bà Trưng',
    coords: [105.8461, 21.0087], updated: '30 phút trước',
    note: 'Giới hạn 60 km/h làn ngoài. Làn trong dành cho xe buýt nhanh BRT.'
  },
  {
    id: 's-07', type: 'camera_speed', road: 'Đường Giải Phóng', district: 'Hoàng Mai',
    coords: [105.8410, 20.9990], value: 60, updated: '10 phút trước',
    note: 'Camera đo tốc độ tự động. Giới hạn 60 km/h. Hướng từ trung tâm ra bến xe Giáp Bát.'
  },
  {
    id: 's-08', type: 'camera_redlight', road: 'Phố Xã Đàn', district: 'Đống Đa',
    coords: [105.8311, 21.0133], updated: '15 phút trước',
    note: 'Camera phạt đèn đỏ tại nút Xã Đàn – Kim Liên. Làn rẽ trái có đèn riêng.'
  },
  {
    id: 's-09', type: 'speed', value: 50, road: 'Phố Tây Sơn', district: 'Đống Đa',
    coords: [105.8271, 21.0074], updated: '8 giờ trước',
    note: 'Giới hạn 50 km/h. Đường có dải phân cách cứng, nhiều điểm quay đầu.'
  },
  {
    id: 's-10', type: 'no_parking', road: 'Phố Nguyễn Trãi', district: 'Thanh Xuân',
    coords: [105.8140, 20.9951], updated: '2 ngày trước',
    note: 'Cấm đỗ xe theo ngày chẵn trên cung đường này. Kiểm tra biển phụ trước khi đỗ.'
  },
  {
    id: 's-11', type: 'camera_combo', road: 'Phố Lê Văn Lương', district: 'Thanh Xuân',
    coords: [105.8060, 21.0021], updated: '5 phút trước',
    note: 'Camera tổng hợp: tốc độ 50 km/h, đèn đỏ và làn đường tại nút Lê Văn Lương – Hoàng Minh Giám.'
  },
  {
    id: 's-12', type: 'speed', value: 60, road: 'Phố Trần Duy Hưng', district: 'Cầu Giấy',
    coords: [105.7931, 21.0108], updated: '4 giờ trước',
    note: 'Giới hạn 60 km/h. Đoạn gần Big C có làn rẽ phải riêng.'
  },
  {
    id: 's-13', type: 'speed', value: 80, road: 'Đường Phạm Hùng', district: 'Nam Từ Liêm',
    coords: [105.7831, 21.0290], updated: '1 giờ trước',
    note: 'Đường trên cao: tối đa 80 km/h, tối thiểu 60 km/h. Cấm xe máy và xe thô sơ.'
  },
  {
    id: 's-14', type: 'speed', value: 80, road: 'Đường Võ Chí Công', district: 'Tây Hồ',
    coords: [105.8072, 21.0699], updated: '2 giờ trước',
    note: 'Giới hạn 80 km/h. Chú ý làn khẩn cấp, không dừng đỗ.'
  },
  {
    id: 's-15', type: 'camera_speed', road: 'Đường Võ Nguyên Giáp', district: 'Tây Hồ',
    coords: [105.8182, 21.0732], value: 80, updated: '20 phút trước',
    note: 'Camera tốc độ trước nút giao Cầu Nhật Tân. Giới hạn 80 km/h.'
  },
  {
    id: 's-16', type: 'railway', road: 'Phố Kim Mã', district: 'Ba Đình',
    coords: [105.8179, 21.0300], updated: '1 ngày trước',
    note: 'Đường ngang qua đường sắt. Dừng quan sát trước khi đi qua.'
  },
  {
    id: 's-17', type: 'school', road: 'Phố Xuân Thủy', district: 'Cầu Giấy',
    coords: [105.7830, 21.0370], updated: '5 giờ trước',
    note: 'Khu vực trường học và ký túc xá. Cấm bấm còi từ 22:00 đến 6:00.'
  },
  {
    id: 's-18', type: 'no_overtaking', road: 'Phố Cầu Giấy', district: 'Cầu Giấy',
    coords: [105.7970, 21.0321], updated: '12 giờ trước',
    note: 'Cấm vượt trong đoạn đường hẹp. Vạch liền ở tim đường.'
  },
  {
    id: 's-19', type: 'speed', value: 50, road: 'Phố Nguyễn Chí Thanh', district: 'Đống Đa',
    coords: [105.8090, 21.0181], updated: '3 giờ trước',
    note: 'Giới hạn 50 km/h. Nhiều cơ quan, trường học hai bên đường.'
  },
  {
    id: 's-20', type: 'speed', value: 50, road: 'Phố Đại La', district: 'Hai Bà Trưng',
    coords: [105.8481, 20.9991], updated: '7 giờ trước',
    note: 'Giới hạn 50 km/h. Đoạn qua cầu vượt có biển nhắc lại.'
  },
  {
    id: 's-21', type: 'camera_redlight', road: 'Phố Minh Khai', district: 'Hai Bà Trưng',
    coords: [105.8581, 20.9961], updated: '25 phút trước',
    note: 'Camera đèn đỏ nút Minh Khai – Đại La. Đèn pha phải bật khi trời tối.'
  },
  {
    id: 's-22', type: 'no_motorbike', road: 'Phố Nguyễn Khoái', district: 'Hai Bà Trưng',
    coords: [105.8622, 20.9920], updated: '9 giờ trước',
    note: 'Cấm xe máy khung 6:00 – 9:00 và 16:00 – 19:00. Lối đi giữa dành cho xe buýt.'
  },
  {
    id: 's-23', type: 'no_entry', road: 'Phố Tràng Thi', district: 'Hoàn Kiếm',
    coords: [105.8500, 21.0256], updated: '4 ngày trước',
    note: 'Đường cấm ô tô đi vào. Chỉ cho phép xe cứu thương và xe ưu tiên.'
  },
  {
    id: 's-24', type: 'camera_combo', road: 'Đường Vành đai 3', district: 'Hoàng Mai',
    coords: [105.8418, 20.9840], updated: '2 phút trước',
    note: 'Camera tổng hợp trên cao tốc vành đai. Giới hạn 80 km/h, làn dừng khẩn cấp bị giám sát.'
  }
]

// Mức độ: free (thông thoáng), moderate (chậm), heavy (ùn tắc)
export const TRAFFIC = [
  { id: 't-01', road: 'Tràng Tiền – Hàng Bài', level: 'moderate', speed: 24, coords: [[105.8536, 21.0264], [105.8549, 21.0242]] },
  { id: 't-02', road: 'Đại Cồ Việt', level: 'heavy', speed: 11, coords: [[105.8438, 21.0138], [105.8464, 21.0084]] },
  { id: 't-03', road: 'Nguyễn Trãi', level: 'moderate', speed: 22, coords: [[105.8115, 20.9926], [105.8161, 20.9976]] },
  { id: 't-04', road: 'Lê Văn Lương', level: 'heavy', speed: 9, coords: [[105.8019, 20.9991], [105.8096, 21.0031]] },
  { id: 't-05', road: 'Phạm Hùng', level: 'free', speed: 62, coords: [[105.7788, 21.0288], [105.7882, 21.0294]] },
  { id: 't-06', road: 'Giải Phóng', level: 'free', speed: 48, coords: [[105.8406, 21.0012], [105.8416, 20.9881]] },
  { id: 't-07', road: 'Tây Sơn', level: 'moderate', speed: 26, coords: [[105.8239, 21.0041], [105.8302, 21.0112]] },
  { id: 't-08', road: 'Võ Nguyên Giáp', level: 'free', speed: 58, coords: [[105.8132, 21.0681], [105.8271, 21.0801]] },
  { id: 't-09', road: 'Minh Khai', level: 'moderate', speed: 19, coords: [[105.8531, 20.9946], [105.8611, 20.9971]] },
  { id: 't-10', road: 'Nguyễn Khoái', level: 'free', speed: 41, coords: [[105.8619, 20.9901], [105.8661, 20.9951]] },
  { id: 't-11', road: 'Đại La', level: 'heavy', speed: 12, coords: [[105.8468, 20.9987], [105.8502, 20.9994]] },
  { id: 't-12', road: 'Nguyễn Chí Thanh', level: 'free', speed: 38, coords: [[105.8065, 21.0168], [105.8112, 21.0191]] }
]

export const TRAFFIC_LEVELS = {
  free: { label: 'Thông thoáng', color: '#22c55e' },
  moderate: { label: 'Chậm', color: '#f59e0b' },
  heavy: { label: 'Ùn tắc', color: '#ef4444' }
}

export const SIGN_LABELS = {
  speed: 'Tốc độ giới hạn',
  no_parking: 'Cấm dừng, đỗ',
  no_entry: 'Cấm đi vào',
  school: 'Khu vực trường học',
  railway: 'Đường ngang đường sắt',
  no_motorbike: 'Cấm xe máy',
  no_overtaking: 'Cấm vượt',
  camera_speed: 'Camera tốc độ',
  camera_redlight: 'Camera đèn đỏ',
  camera_combo: 'Camera tổng hợp'
}

export const SIGN_GROUPS = {
  sign: ['speed', 'no_parking', 'no_entry', 'school', 'railway', 'no_motorbike', 'no_overtaking'],
  camera: ['camera_speed', 'camera_redlight', 'camera_combo']
}

export function isCamera(sign) {
  return SIGN_GROUPS.camera.includes(sign.type)
}

export function signTitle(sign) {
  if (sign.type === 'speed') return `Tốc độ ${sign.value} km/h`
  if (sign.type === 'camera_speed') return `Camera tốc độ ${sign.value ? `· ${sign.value} km/h` : ''}`.trim()
  return SIGN_LABELS[sign.type]
}

export function haversine(a, b) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b[1] - a[1])
  const dLng = toRad(b[0] - a[0])
  const lat1 = toRad(a[1])
  const lat2 = toRad(b[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toFixed(1)} km`
}
