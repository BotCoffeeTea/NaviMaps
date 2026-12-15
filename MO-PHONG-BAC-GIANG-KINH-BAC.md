# Báo cáo mô phỏng test: Phường Bắc Giang → Phường Kinh Bắc

- Ngày chạy: 15/12/2026
- Điểm đi: UBND phường Bắc Giang (Số 10, đường Hoàng Văn Thụ), Phường Bắc Giang
- Điểm đến: UBND phường Kinh Bắc (Số 10, đường Phù Đổng Thiên Vương), Phường Kinh Bắc
- Chiều dài cung đường: 19,6 km
- Thời gian mô phỏng: 18,1 phút (18:08); OSRM tham chiếu: 20,6 phút
- Tốc độ mô phỏng: trung bình 65 km/h, cao nhất 100 km/h
- Số đoạn giới hạn tốc độ: 10; số biển báo: 10; số nút đèn tín hiệu: 3

## 1. Tốc độ giới hạn trên cung đường

| Km | Đoạn đường | Giới hạn (km/h) | Thời gian mô phỏng | Tốc độ TB mô phỏng | Nguồn | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 0,0–1,2 | Ngô Văn Cảnh – Lê Lợi – Hùng Vương | 50 | 1:31 | 48 km/h | Mặc định đô thị | Trong khu đông dân cư (phường Bắc Giang); OSM không gắn maxspeed. Mức 50 km/h theo Thông tư 38/2024. |
| 1,2–1,7 | Nhánh vào cao tốc | 60 | 0:28 | 60 km/h | OSM | maxspeed=60 trên nhánh vào (motorway_link). |
| 1,7–9,7 | Cao tốc Hà Nội – Bắc Giang (CT.01/QL1) | 100 (tối thiểu 60) | 4:53 | 99 km/h | OSM | maxspeed=100, minspeed=60; cấm xe máy và cấm vượt; có cầu Xương Giang. |
| 9,7–9,9 | Nhánh ra Quốc lộ 37 | 50 | 0:12 | 50 km/h | Mô phỏng | OSM không gắn maxspeed; đặt 50 km/h cho nhánh ra. |
| 9,9–14,1 | Đường tỉnh 398C | 60 | 4:15 | 60 km/h | Mô phỏng | OSM không gắn maxspeed; đặt 60 km/h cho đường tỉnh. |
| 14,1–14,6 | Đường dân sinh | 40 | 0:47 | 40 km/h | Mô phỏng | Đoạn residential không tên; đặt 40 km/h. |
| 14,6–16,8 | Thân Công Tài – ĐT.295B – Cầu Thị Cầu | 50 | 2:39 | 50 km/h | Mặc định đô thị | Vào phường Kinh Bắc; OSM không gắn maxspeed. Mức 50 km/h theo Thông tư 38/2024. |
| 16,8–19,1 | Lý Thường Kiệt – Ngô Gia Tự | 50 | 2:41 | 50 km/h | Mặc định đô thị | Trục chính đô thị Bắc Ninh; OSM không gắn maxspeed. Có đèn tín hiệu tại km 18,39 và 19,06. |
| 19,1–19,4 | Kinh Dương Vương | 50 | 0:24 | 50 km/h | Mô phỏng | OSM không gắn maxspeed; có đèn tín hiệu tại km 19,39. |
| 19,4–19,6 | Hai Bà Trưng – Phù Đổng Thiên Vương | 50 | 0:18 | 50 km/h | OSM | maxspeed=50 trên đường Hai Bà Trưng; rẽ vào UBND phường Kinh Bắc. |

## 2. Biển báo trên cung đường

| Km | Biển báo | Vị trí / đoạn | Ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| 0,2 | Tốc độ 50 km/h | Lê Lợi | Bắt đầu khu đô thị phường Bắc Giang | Mô phỏng |
| 1,4 | Tốc độ 60 km/h | Nhánh vào cao tốc | Giới hạn trên nhánh vào | OSM |
| 1,6 | Tốc độ 100 km/h | Cao tốc Hà Nội – Bắc Giang | Tối đa 100 km/h, tối thiểu 60 km/h | OSM |
| 1,7 | Cấm xe máy | Cao tốc Hà Nội – Bắc Giang | Cấm xe máy trên cao tốc | OSM |
| 1,8 | Cấm vượt | Cao tốc Hà Nội – Bắc Giang | Cấm vượt trên cao tốc | OSM |
| 9,7 | Tốc độ 50 km/h | Nhánh ra Quốc lộ 37 | Giảm tốc khi ra khỏi cao tốc | Mô phỏng |
| 9,9 | Tốc độ 60 km/h | Đường tỉnh 398C | Mức mô phỏng cho đường tỉnh | Mô phỏng |
| 14,2 | Tốc độ 40 km/h | Đường dân sinh | Đoạn dân sinh hẹp | Mô phỏng |
| 14,7 | Tốc độ 50 km/h | Thân Công Tài – ĐT.295B | Vào khu đô thị phường Kinh Bắc | Mô phỏng |
| 19,4 | Tốc độ 50 km/h | Hai Bà Trưng | Đoạn cuối tới UBND phường Kinh Bắc | OSM |

## 3. Đèn tín hiệu trên cung đường (OSM)

| Km | Nút giao | Toạ độ |
| --- | --- | --- |
| 18,4 | Lý Thường Kiệt | 106.08028, 21.19340 |
| 19,1 | Ngô Gia Tự | 106.07524, 21.18993 |
| 19,4 | Kinh Dương Vương | 106.07669, 21.18757 |

## 4. Ghi chú dữ liệu

Tuyến đường: OSRM công khai (19,6 km, 20,6 phút tham chiếu). Giới hạn tốc độ: thẻ maxspeed của OpenStreetMap (100 km/h và tối thiểu 60 km/h trên cao tốc; 60 km/h nhánh vào; 50 km/h đường Hai Bà Trưng). Những đoạn OSM không ghi maxspeed được đặt mức mô phỏng hoặc mức mặc định đô thị theo Thông tư 38/2024/TT-BGTVT. Đèn tín hiệu: nút OSM gắn highway=traffic_signals. Đây là dữ liệu mẫu cho mô phỏng, không phải danh mục biển báo chính thức.

Mô phỏng dùng gia tốc tối đa 1,4 m/s² và giảm tốc tối đa 1,8 m/s², chuẩn bị giảm tốc trước đoạn có giới hạn thấp hơn.
Tốc độ mô phỏng không vượt giới hạn của từng đoạn. Đây là dữ liệu mẫu để kiểm thử, cần thay bằng dữ liệu chính thức khi triển khai.
