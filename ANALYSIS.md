# Phân tích APK DATMAP 1.10.7 và phạm vi dự án

## 1. Thông tin tĩnh thu được

| Mục | Giá trị |
| --- | --- |
| Tệp | `releases/DATMAP 1.10.7-261129 com.datmap.app.apk` (32 MB) |
| Package | `com.datmap.app` |
| Phiên bản | 1.10.7 (versionCode 80) |
| SDK | min 24, target/compile 36 |
| Nền tảng | Flutter (Android), có `classes.dex` 6,7 MB và `assets/flutter_assets` 24 MB |
| Ký | APK đã qua xử lý, có `stamp-cert-sha256`; thiếu thư mục `lib/` |

Kiểm tra bằng androguard trên manifest nhị phân. APK **không có** thư mục `lib/**`
(`libapp.so`, `libflutter.so`, thư viện Mapbox). Vì vậy đây là một APK chia tách
(base split) hoặc gói không đầy đủ: không thể chạy và không chứa mã Dart AOT.
Mã giao diện chính nằm trong `libapp.so`, nên không có mã nguồn Dart để đọc.

## 2. Quyền và dịch vụ

- Vị trí: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`,
  `FOREGROUND_SERVICE_LOCATION`.
- Camera và ghi âm: `CAMERA`, `RECORD_AUDIO`, `FOREGROUND_SERVICE_CAMERA`.
- Bluetooth và thiết bị gần: `BLUETOOTH_*`, `NEARBY_WIFI_DEVICES` (kết nối xe, đồng hồ).
- Lớp nổi và thông báo: `SYSTEM_ALERT_WINDOW`, `POST_NOTIFICATIONS`, `WAKE_LOCK`.
- Android Auto: `androidx.car.app.NAVIGATION_TEMPLATES`, `ACCESS_SURFACE`.

Dịch vụ chính trong manifest:

- `com.datmap.app.vehicle.VehicleFgsService` — dịch vụ nền cho chế độ lái xe.
- `com.datmap.app.camera.CameraFgsService` — camera hành trình / AI camera.
- `com.datmap.app.dash.DashFgsService` — bảng đồng hồ (HUD).
- `flutter.overlay.window.flutter_overlay_window.OverlayService` — cửa sổ nổi.
- `com.datmap.app.car.DatmapCarAppService` — Android Auto.
- `com.baseflow.geolocator.GeolocatorLocationService` — lấy vị trí.

Chuỗi trong DEX cho thấy các intent điều khiển từ xa: `com.datmap.app.camera.STOP`,
`com.datmap.app.dash.START`, `com.datmap.app.dash.STOP`. Có SDK Mapbox
(`com.mapbox.*`), Firebase, ML Kit quét mã vạch, Google Play Integrity, đăng nhập Google.

## 3. Tài sản giao diện (chỉ kiểm kê, không sao chép)

| Thư mục | Nội dung | Suy ra chức năng |
| --- | --- | --- |
| `assets/hud` | Ảnh tốc độ 30–120, 900xxx, mũi tên rẽ, làn, biển cấm đỗ, đường sắt | HUD dẫn đường, giới hạn tốc độ, chỉ làn |
| `assets/alert` | 35 ảnh: camera AI, cấm xe, cấm rẽ, cấm vượt, khu dân cư, hầm, đường sắt | Cảnh báo điểm nóng khi lái |
| `assets/traffic_report` | Tai nạn, ùn tắc, thời tiết, ngập, sương mù, ổ gà, đèn hỏng | Báo cáo giao thông cộng đồng |
| `assets/icons` | Camera theo loại (tốc độ, đèn đỏ, tổng hợp, AI), biển cảnh báo, xe 3D | Marker bản đồ, mô hình xe 3D |
| `assets/lanes`, `restriction`, `routing` | Mũi tên làn, hướng rẽ, vòng xuyến | Dẫn đường từng bước |
| `assets/voice/vi` | Gói giọng nói tiếng Việt | Thông báo bằng giọng nói |

Logo: ghim bản đồ xanh, tờ bản đồ gấp, biển 60 km/h và camera tốc độ. Ứng dụng hướng
tới tài xế Việt Nam: cảnh báo biển báo, tốc độ, camera phạt nguội và chia sẻ ùn tắc.

## 4. Giới hạn thực hiện

APK có `assets/policy/NOTICE.md` ghi rõ phần mềm độc quyền, cấm dịch ngược, trích xuất
và phân phối lại. Vì vậy tôi **không** dịch ngược mã, không trích xuất hay dùng lại
hình ảnh, âm thanh, dữ liệu, nhãn hiệu của DATMAP. Tôi cũng không tạo bản sao giao diện.

Phân tích ở trên chỉ dùng siêu dữ liệu công khai của gói cài đặt (manifest, tên dịch vụ,
danh mục tệp) để hiểu **nhóm chức năng**. Dự án mới viết độc lập, dùng thư viện mã nguồn mở.

## 5. Dự án mới: NaviMaps

Ứng dụng web độc lập, không dùng mã hay tài sản của DATMAP:

- **React 19 + Vite**, **MapLibre GL JS 5** với dữ liệu vector OpenFreeMap (OpenStreetMap).
- Bản đồ 3D: nghiêng 55°, nhà dạng khối, bầu trời, xoay và zoom; công tắc 2D/3D.
- Dữ liệu giao thông mẫu cho Hà Nội: 24 biển báo/camera, 12 đoạn đường có mật độ.
- Biểu tượng biển báo vẽ bằng SVG gốc trong `src/components/signMarkup.js`.
- HUD: giới hạn tốc độ gần nhất, tốc độ mô phỏng, cảnh báo vượt tốc độ, camera gần nhất.
- Tìm kiếm, lọc, danh sách theo khoảng cách, tấm chi tiết, chỉ đường OSRM.
- Giao diện kính mờ sáng/tối, bố cục riêng cho điện thoại (bảng dưới dạng tấm trượt).

### Hướng phát triển tiếp

1. Thay dữ liệu mẫu bằng API thật (biển báo, camera, tốc độ, ùn tắc) và cache offline.
2. Định vị GPS thật và dẫn đường theo từng bước, thông báo giọng nói tiếng Việt.
3. Mô hình 3D cho cầu, hầm, nút giao; bật địa hình khi ra khỏi đồng bằng.
4. Báo cáo sự cố từ người dùng, kiểm duyệt và hiển thị theo thời gian thực.
