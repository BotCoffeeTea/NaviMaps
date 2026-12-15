# NaviMaps — Bản đồ giao thông 3D

Ứng dụng web bản đồ 3D cho Hà Nội: biển báo, tốc độ giới hạn, camera giao thông và
mật độ ùn tắc. Giao diện tiếng Việt, tối ưu cho cả màn hình máy tính và điện thoại.

## Chạy dự án

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Chức năng

- **Bản đồ 3D**: MapLibre GL + dữ liệu OpenFreeMap (OpenStreetMap). Nghiêng bản đồ,
  nhà cao tầng dạng khối, bầu trời, xoay/zoom, nút về hướng bắc.
- **Dữ liệu giao thông**: 24 biển báo và camera (tốc độ 40/50/60/80, cấm đỗ, cấm xe máy,
  trường học, đường sắt, camera đèn đỏ…) và 12 đoạn đường có mật độ thông thoáng/chậm/ùn tắc.
- **HUD tốc độ**: giới hạn gần nhất, tốc độ mô phỏng (nút −/+), cảnh báo khi vượt giới hạn,
  camera gần nhất kèm khoảng cách.
- **Tìm kiếm** địa điểm và biển báo, lọc theo nhóm, danh sách sắp xếp theo khoảng cách.
- **Chỉ đường**: gọi OSRM công khai, vẽ tuyến trên bản đồ, hiện km và phút; tự dùng
  tuyến ước tính nếu dịch vụ không trả lời.
- **Tuyến toàn quốc (34 tỉnh thành)**: chọn điểm đi/đến trong 34 tỉnh thành; OSRM tính
  tuyến, Valhalla lấy giới hạn tốc độ và đèn tín hiệu dọc tuyến từ OSM, OSRM trả chỉ dẫn
  làn từ `turn:lanes` OSM. Tuyến dài được chia đoạn ≤140 km để lấy dữ liệu OSM; biển báo
  và chỉ dẫn làn hiện khi mô phỏng tuyến (nút «Mô phỏng tuyến») và trong chế độ lái xe.
  Có thanh tiến độ, nút Huỷ, tự thử lại khi lỗi mạng, tự chuyển nguồn OSRM dự phòng và
  nút «Thử lại» / «Thử lại dữ liệu OSM» khi máy chủ lỗi hoặc thiếu dữ liệu.
- **Mô phỏng test**: cung đường Phường Bắc Giang → Phường Kinh Bắc (19,6 km) chạy tự động
  trên bản đồ; HUD đổi giới hạn theo từng đoạn; báo cáo tốc độ giới hạn và biển báo trên tuyến.
- **Cảnh báo tốc độ và biển báo**: HUD báo «Sắp tới» khi còn ≤ 350 m tới biển kế tiếp, báo
  vượt giới hạn kèm nút đưa tốc độ về giới hạn.
- **Chỉ dẫn làn**: thẻ làn tự vẽ (mũi tên SVG) hiện khi còn ≤ 800 m tới điểm rẽ có thẻ
  `turn:lanes` trong OpenStreetMap; đánh dấu làn nên đi.
- **Chế độ lái xe**: lớp toàn màn hình nền tối cho mô phỏng: tốc độ lớn, biển giới hạn,
  cảnh báo biển kế tiếp, chỉ dẫn làn, tiến độ và nút Tạm dừng/Báo cáo/Về bản đồ.
- **Sáng/tối**, giao diện kính mờ, tấm chi tiết trượt lên, có phím tắt `Ctrl/Cmd + K`.

## Dữ liệu

Toạ độ và nội dung trong `src/data/traffic.js` là **dữ liệu mẫu** gần đúng cho Hà Nội,
không phải dữ liệu chính thức. Muốn dùng dữ liệu thật, thay danh sách `SIGNS` và `TRAFFIC`
bằng dữ liệu từ API của bạn. Bản đồ nền cần Internet.

Dữ liệu mô phỏng test nằm ở `src/data/simulation.js` (tuyến OSRM) và
`src/data/simulation-osm.js` (tệp tự động tạo từ OpenStreetMap: maxspeed, biển báo,
đèn tín hiệu, `turn:lanes`; ngày 15/12/2026). Chạy `npm run osm` để lấy lại dữ liệu OSM,
`npm run simulate` để chạy mô phỏng bằng Node và ghi báo cáo `MO-PHONG-BAC-GIANG-KINH-BAC.md`.

Dữ liệu tuyến toàn quốc lấy trực tiếp khi người dùng lập tuyến: `src/data/nationalRoute.js`
gọi OSRM và Valhalla. Nguồn OSRM chính là `routing.openstreetmap.de/routed-car` (FOSSGIS),
tự chuyển sang `router.project-osrm.org` nếu nguồn chính lỗi. Valhalla dùng
`valhalla1.openstreetmap.de`; mỗi đoạn được thử tối đa 3 lần, thời gian chờ tăng dần. Giới
hạn thiếu trong OSM dùng mặc định 50 km/h (cao tốc 100 km/h), nguồn
ghi «Mặc định»; đoạn không lấy được dữ liệu OSM được ghi rõ trong báo cáo tuyến và có nút
«Thử lại dữ liệu OSM» để tải lại riêng phần dữ liệu OSM mà không tính lại tuyến.

## Cấu trúc

```
src/
  App.jsx                 giao diện, tìm kiếm, HUD, chỉ đường
  components/MapCanvas.jsx bản đồ, lớp giao thông, marker, tuyến đường
  components/signMarkup.js biểu tượng biển báo/camera vẽ bằng SVG
  components/LaneGuide.jsx thẻ chỉ dẫn làn, mũi tên làn vẽ bằng SVG
  data/traffic.js          dữ liệu mẫu, nhãn, hàm khoảng cách
  data/simulation.js       bộ máy mô phỏng dùng chung, cung đường mẫu Bắc Giang – Kinh Bắc
  data/simulation-osm.js   dữ liệu OSM tự động tạo cho cung đường mô phỏng
  data/nationalRoute.js    34 tỉnh thành, lập tuyến OSRM + dữ liệu OSM dọc tuyến
  styles.css               giao diện sáng/tối, responsive
scripts/mo-phong.mjs       chạy mô phỏng, ghi báo cáo
scripts/lay-du-lieu-osm.mjs lấy dữ liệu thật từ OpenStreetMap cho cung đường
```

## Ghi chú về APK trong `releases/`

Xem [ANALYSIS.md](ANALYSIS.md). Dự án này là bản viết độc lập: không dùng mã, tài sản
hình ảnh hay dữ liệu của ứng dụng DATMAP. Các tính năng cảnh báo, chỉ dẫn làn và chế độ
lái xe được tự thiết kế; không dùng mã, tài sản hay dữ liệu của ứng dụng MapCar.
