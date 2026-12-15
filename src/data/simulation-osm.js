// TỆP TỰ ĐỘNG TẠO bởi scripts/lay-du-lieu-osm.mjs — không sửa tay.
// Nguồn: OpenStreetMap (ODbL) qua API OSM, truy vấn ngày 15/12/2026; tuyến OSRM công khai.
// Chạy lại: npm run osm

export const SIM_OSM = {
  "segments": [
    {
      "id": "sg-01",
      "road": "Ngô Văn Cảnh – Lê Lợi – Hùng Vương – Nhánh nối",
      "fromKm": 0,
      "toKm": 1.172,
      "limit": 50,
      "source": "Mặc định",
      "note": "OSM thiếu maxspeed (way 627803684, way 326038674, way 325363410, way 325364500, way 628673732); dùng mức mặc định 50 km/h.",
      "osm": [
        "627803684",
        "326038674",
        "325363410",
        "325364500",
        "628673732"
      ]
    },
    {
      "id": "sg-02",
      "road": "Nhánh vào cao tốc",
      "fromKm": 1.172,
      "toKm": 1.368,
      "limit": 60,
      "source": "OSM",
      "note": "OSM way 1251228693: maxspeed=60.",
      "osm": [
        "1251228693"
      ]
    },
    {
      "id": "sg-03",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "fromKm": 1.368,
      "toKm": 1.648,
      "limit": 100,
      "source": "Mặc định",
      "note": "OSM thiếu maxspeed (way 1181053972); dùng mức mặc định 100 km/h cho đường cao tốc.",
      "osm": [
        "1181053972"
      ]
    },
    {
      "id": "sg-04",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "fromKm": 1.648,
      "toKm": 1.928,
      "limit": 100,
      "source": "OSM",
      "note": "OSM way 275585937: maxspeed=100.",
      "osm": [
        "275585937"
      ]
    },
    {
      "id": "sg-05",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "fromKm": 1.928,
      "toKm": 2.244,
      "limit": 70,
      "minLimit": 60,
      "source": "OSM",
      "note": "OSM way 1376935289: maxspeed=70, minspeed=60.",
      "osm": [
        "1376935289"
      ]
    },
    {
      "id": "sg-06",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "fromKm": 2.244,
      "toKm": 9.552,
      "limit": 100,
      "minLimit": 60,
      "source": "OSM",
      "note": "OSM way 1423914775, way 1584413040, way 1584413041, way 1585348196, way 1585348197, way 1098284146, way 1585348258, way 1585348257: maxspeed=100, minspeed=60. Bỏ qua OSM way 1584413041: maxspeed=50 trên đoạn 40 m giữa hai đoạn 100 km/h. Bỏ qua OSM way 1585348258: maxspeed=50 trên đoạn 60 m giữa hai đoạn 100 km/h.",
      "osm": [
        "1423914775",
        "1584413040",
        "1584413041",
        "1585348196",
        "1585348197",
        "1098284146",
        "1585348258",
        "1585348257"
      ]
    },
    {
      "id": "sg-07",
      "road": "Nhánh ra Quốc lộ 37 → Kinh Dương Vương",
      "fromKm": 9.552,
      "toKm": 19.4,
      "limit": 50,
      "source": "Mặc định",
      "note": "OSM thiếu maxspeed (way 1134824184, way 1134824183, way 1134824172, way 1423914777, way 895806246, way 1319257406, way 895806256, way 749736725, way 1421330192, way 480704615, way 1579074668, way 1370665714, way 1020579364, way 1497974048, way 1497974049, way 1333495055, way 1579074664, way 1240773567, way 1240693335, way 1579074662, way 1559840708, way 1579074660); dùng mức mặc định 50 km/h.",
      "osm": [
        "1134824184",
        "1134824183",
        "1134824172",
        "1423914777",
        "895806246",
        "1319257406",
        "895806256",
        "749736725",
        "1421330192",
        "480704615",
        "1579074668",
        "1370665714",
        "1020579364",
        "1497974048",
        "1497974049",
        "1333495055",
        "1579074664",
        "1240773567",
        "1240693335",
        "1579074662",
        "1559840708",
        "1579074660"
      ]
    },
    {
      "id": "sg-08",
      "road": "Đường Hai Bà Trưng",
      "fromKm": 19.4,
      "toKm": 19.54,
      "limit": 50,
      "source": "OSM",
      "note": "OSM way 318676709: maxspeed=50.",
      "osm": [
        "318676709"
      ]
    },
    {
      "id": "sg-09",
      "road": "Đường nội bộ",
      "fromKm": 19.54,
      "toKm": 19.644,
      "limit": 50,
      "source": "Mặc định",
      "note": "OSM thiếu maxspeed (way 1024712335, way 1024712332); dùng mức mặc định 50 km/h.",
      "osm": [
        "1024712335",
        "1024712332"
      ]
    }
  ],
  "signs": [
    {
      "id": "sg-s01",
      "km": 1.172,
      "coords": [
        106.20575,
        21.268828865694413
      ],
      "type": "speed",
      "value": 60,
      "title": "Tốc độ 60 km/h",
      "road": "Nhánh vào cao tốc",
      "note": "Bắt đầu đoạn maxspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ).",
      "source": "OSM"
    },
    {
      "id": "sg-s02",
      "km": 1.368,
      "coords": [
        106.2045159848727,
        21.267609760421024
      ],
      "type": "speed",
      "value": 100,
      "title": "Tốc độ 100 km/h",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "note": "Bắt đầu đoạn 100 km/h theo mức mặc định (OSM thiếu maxspeed).",
      "source": "Mặc định"
    },
    {
      "id": "sg-s03",
      "km": 1.648,
      "coords": [
        106.2023396380735,
        21.26611729339237
      ],
      "type": "no_motorbike",
      "title": "Cấm xe máy",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "note": "OSM way 275585937: motorcycle=no.",
      "source": "OSM"
    },
    {
      "id": "sg-s04",
      "km": 1.648,
      "coords": [
        106.2023396380735,
        21.26611729339237
      ],
      "type": "no_overtaking",
      "title": "Cấm vượt",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "note": "OSM way 275585937: overtaking=no.",
      "source": "OSM"
    },
    {
      "id": "sg-s05",
      "km": 1.928,
      "coords": [
        106.2001629011476,
        21.264625330783606
      ],
      "type": "speed",
      "value": 70,
      "title": "Tốc độ 70 km/h",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "note": "Bắt đầu đoạn maxspeed=70, minspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ).",
      "source": "OSM"
    },
    {
      "id": "sg-s06",
      "km": 2.244,
      "coords": [
        106.19768063514516,
        21.26297472562419
      ],
      "type": "speed",
      "value": 100,
      "title": "Tốc độ 100 km/h",
      "road": "Đường cao tốc Hà Nội – Bắc Giang (CT.01/QL.1)",
      "note": "Bắt đầu đoạn maxspeed=100, minspeed=60 theo OSM (chi tiết way ở bảng giới hạn tốc độ).",
      "source": "OSM"
    },
    {
      "id": "sg-s07",
      "km": 9.552,
      "coords": [
        106.132400300108,
        21.24976288264994
      ],
      "type": "speed",
      "value": 50,
      "title": "Tốc độ 50 km/h",
      "road": "Nhánh ra Quốc lộ 37",
      "note": "Bắt đầu đoạn 50 km/h theo mức mặc định (OSM thiếu maxspeed).",
      "source": "Mặc định"
    }
  ],
  "signals": [
    {
      "km": 18.417,
      "coords": [
        106.0801999,
        21.1931256
      ],
      "road": "Đường Ngô Gia Tự"
    },
    {
      "km": 19.069,
      "coords": [
        106.074842,
        21.1897036
      ],
      "road": "Đường Ngô Gia Tự"
    },
    {
      "km": 19.376,
      "coords": [
        106.076624,
        21.1874871
      ],
      "road": "Đường Kinh Dương Vương"
    }
  ],
  "lanes": [
    {
      "km": 19.348,
      "title": "Rẽ phải vào Đường Hai Bà Trưng",
      "lanes": [
        {
          "dirs": [
            "left",
            "straight"
          ]
        },
        {
          "dirs": [
            "left",
            "straight",
            "right"
          ]
        },
        {
          "dirs": [
            "straight",
            "right"
          ],
          "active": true
        }
      ],
      "note": "OSM way 1579074660: lanes=3, turn:lanes=left;through|left;through;right|through;right. Làn 3 (bên phải) là làn nên đi.",
      "source": "OSM",
      "osm": [
        "1579074660"
      ]
    }
  ],
  "note": "Tuyến đường: OSRM công khai (19,6 km, 20,6 phút tham chiếu). Giới hạn tốc độ, biển báo, đèn tín hiệu và chỉ dẫn làn: lấy từ OpenStreetMap qua API OSM ngày 15/12/2026. 5 đoạn có maxspeed thật từ OSM; 4 đoạn OSM thiếu maxspeed nên dùng mức mặc định (50 km/h, riêng đường cao tốc 100 km/h) và được ghi nguồn \"Mặc định\". Biển tốc độ được suy ra tại điểm đổi giới hạn; biển cấm xe máy và cấm vượt lấy từ thẻ motorcycle=no, overtaking=no. Chỉ dẫn làn: 1 điểm rẽ có turn:lanes trong OSM. Đoạn cao tốc ngắn gắn maxspeed thấp bất thường: Bỏ qua OSM way 1584413041: maxspeed=50 trên đoạn 40 m giữa hai đoạn 100 km/h. Bỏ qua OSM way 1585348258: maxspeed=50 trên đoạn 60 m giữa hai đoạn 100 km/h. Bỏ qua turn:lanes sai số làn: way 1579074664 (km 19.04: lanes=2, turn:lanes=left;through;right). Các node traffic_sign=yes trên cao tốc không ghi loại biển nên không dùng làm cảnh báo. Đây là dữ liệu OSM tại ngày truy vấn, không phải danh mục biển báo chính thức."
}
