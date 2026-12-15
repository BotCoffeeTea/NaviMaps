# Báo cáo mô phỏng test: Phường Bắc Giang → Phường Kinh Bắc

- Ngày chạy: 15/12/2026
- Điểm đi: UBND phường Bắc Giang (Số 10, đường Hoàng Văn Thụ), Phường Bắc Giang
- Điểm đến: UBND phường Kinh Bắc (Số 10, đường Phù Đổng Thiên Vương), Phường Kinh Bắc
- Chiều dài cung đường: 19,6 km
- Thời gian mô phỏng: 18,9 phút (18:54); OSRM tham chiếu: 20,6 phút
- Tốc độ mô phỏng: trung bình 62 km/h, cao nhất 100 km/h
- Số đoạn giới hạn tốc độ: 9; số biển báo: 7; số nút đèn tín hiệu: 3

## 1. Tốc độ giới hạn trên cung đường

| Km | Đoạn đường | Giới hạn (km/h) | Thời gian mô phỏng | Tốc độ TB mô phỏng | Nguồn | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 0,0–1,2 | Ngô Văn Cảnh – Lê Lợi – Hùng Vương – Nhánh nối | 50 | 1:29 | 47 km/h | Mặc định | OSM thiếu maxspeed (way 627803684, way 326038674, way 325363410, way 325364500, way 628673732); dùng mức mặc định 50 km/h. |
| 1,2–1,4 | Nhánh vào cao tốc | 60 | 0:12 | 59 km/h | OSM | OSM way 1251228693: maxspeed=60. |
| 1,4–1,6 | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | 100 | 0:12 | 87 km/h | Mặc định | OSM thiếu maxspeed (way 1181053972); dùng mức mặc định 100 km/h cho đường cao tốc. |
| 1,6–1,9 | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | 100 | 0:11 | 90 km/h | OSM | OSM way 275585937: maxspeed=100. |
| 1,9–2,2 | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | 70 (tối thiểu 60) | 0:16 | 70 km/h | OSM | OSM way 1376935289: maxspeed=70, minspeed=60. |
| 2,2–9,6 | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | 100 (tối thiểu 60) | 4:27 | 98 km/h | OSM | OSM way 1423914775, way 1584413040, way 1584413041, way 1585348196, way 1585348197, way 1098284146, way 1585348258, way 1585348257: maxspeed=100, minspeed=60. Bỏ qua OSM way 1584413041: maxspeed=50 trên đoạn 40 m giữa hai đoạn 100 km/h. Bỏ qua OSM way 1585348258: maxspeed=50 trên đoạn 60 m giữa hai đoạn 100 km/h. |
| 9,6–19,4 | Nhánh ra Quốc lộ 37 → Kinh Dương Vương | 50 | 11:49 | 50 km/h | Mặc định | OSM thiếu maxspeed (way 1134824184, way 1134824183, way 1134824172, way 1423914777, way 895806246, way 1319257406, way 895806256, way 749736725, way 1421330192, way 480704615, way 1579074668, way 1370665714, way 1020579364, way 1497974048, way 1497974049, way 1333495055, way 1579074664, way 1240773567, way 1240693335, way 1579074662, way 1559840708, way 1579074660); dùng mức mặc định 50 km/h. |
| 19,4–19,5 | Đường Hai Bà Trưng | 50 | 0:10 | 50 km/h | OSM | OSM way 318676709: maxspeed=50. |
| 19,5–19,6 | Đường nội bộ | 50 | 0:08 | 47 km/h | Mặc định | OSM thiếu maxspeed (way 1024712335, way 1024712332); dùng mức mặc định 50 km/h. |

## 2. Biển báo trên cung đường

| Km | Biển báo | Vị trí / đoạn | Ghi chú | Nguồn |
| --- | --- | --- | --- | --- |
| 1,2 | Tốc độ 60 km/h | Nhánh vào cao tốc | Bắt đầu đoạn maxspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ). | OSM |
| 1,4 | Tốc độ 100 km/h | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | Bắt đầu đoạn 100 km/h theo mức mặc định (OSM thiếu maxspeed). | Mặc định |
| 1,6 | Cấm xe máy | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | OSM way 275585937: motorcycle=no. | OSM |
| 1,6 | Cấm vượt | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | OSM way 275585937: overtaking=no. | OSM |
| 1,9 | Tốc độ 70 km/h | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | Bắt đầu đoạn maxspeed=70, minspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ). | OSM |
| 2,2 | Tốc độ 100 km/h | Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1) | Bắt đầu đoạn maxspeed=100, minspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ). | OSM |
| 9,6 | Tốc độ 50 km/h | Nhánh ra Quốc lộ 37 | Bắt đầu đoạn 50 km/h theo mức mặc định (OSM thiếu maxspeed). | Mặc định |

## 3. Đèn tín hiệu trên cung đường (OSM)

| Km | Nút giao | Toạ độ |
| --- | --- | --- |
| 18,4 | Đường Ngô Gia Tự | 106.08020, 21.19313 |
| 19,1 | Đường Ngô Gia Tự | 106.07484, 21.18970 |
| 19,4 | Đường Kinh Dương Vương | 106.07662, 21.18749 |

## 4. Chỉ dẫn làn (OSM)

| Km | Hướng đi | Làn (trái → phải; in đậm là làn nên đi) | Nguồn | Ghi chú |
| --- | --- | --- | --- | --- |
| 19,3 | Rẽ phải vào Đường Hai Bà Trưng | trái+thẳng | trái+thẳng+phải | **thẳng+phải** | OSM | OSM way 1579074660: lanes=3, turn:lanes=left;through|left;through;right|through;right. Làn 3 (bên phải) là làn nên đi. |

## 5. Ghi chú dữ liệu

Tuyến đường: OSRM công khai (19,6 km, 20,6 phút tham chiếu). Giới hạn tốc độ, biển báo, đèn tín hiệu và chỉ dẫn làn: lấy từ OpenStreetMap qua API OSM ngày 15/12/2026. 5 đoạn có maxspeed thật từ OSM; 4 đoạn OSM thiếu maxspeed nên dùng mức mặc định (50 km/h, riêng đường cao tốc 100 km/h) và được ghi nguồn "Mặc định". Biển tốc độ được suy ra tại điểm đổi giới hạn; biển cấm xe máy và cấm vượt lấy từ thẻ motorcycle=no, overtaking=no. Chỉ dẫn làn: 1 điểm rẽ có turn:lanes trong OSM. Đoạn cao tốc ngắn gắn maxspeed thấp bất thường: Bỏ qua OSM way 1584413041: maxspeed=50 trên đoạn 40 m giữa hai đoạn 100 km/h. Bỏ qua OSM way 1585348258: maxspeed=50 trên đoạn 60 m giữa hai đoạn 100 km/h. Bỏ qua turn:lanes sai số làn: way 1579074664 (km 19.04: lanes=2, turn:lanes=left;through;right). Các node traffic_sign=yes trên cao tốc không ghi loại biển nên không dùng làm cảnh báo. Đây là dữ liệu OSM tại ngày truy vấn, không phải danh mục biển báo chính thức.

Mô phỏng dùng gia tốc tối đa 1,4 m/s² và giảm tốc tối đa 1,8 m/s², chuẩn bị giảm tốc trước đoạn có giới hạn thấp hơn.
Tốc độ mô phỏng không vượt giới hạn của từng đoạn. Đây là dữ liệu mẫu để kiểm thử, cần thay bằng dữ liệu chính thức khi triển khai.
