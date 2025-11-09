# Dự án Prediction Bitcoin

## Giới thiệu

Dự án **Prediction Bitcoin** hướng đến việc xây dựng hệ thống dự đoán giá Bitcoin theo thời gian thực.  
Mục tiêu là huấn luyện mô hình học sâu để dự đoán xu hướng biến động giá và triển khai toàn bộ pipeline xử lý dữ liệu realtime.

---

## 1. Mục tiêu

- Huấn luyện mô hình dự đoán giá Bitcoin dựa trên dữ liệu lịch sử.
- Thiết kế kiến trúc xử lý dữ liệu theo thời gian thực.
- Triển khai hệ thống trực quan trên giao diện web.

---

## 2. Mô hình học máy

- Sử dụng mô hình **CNN-LSTM** kết hợp giữa mạng tích chập (CNN) và mạng hồi tiếp (LSTM).
- CNN được dùng để trích xuất đặc trưng theo không gian.
- LSTM xử lý chuỗi thời gian nhằm dự đoán giá kế tiếp của Bitcoin.

---

## 3. Kiến trúc hệ thống

Hệ thống được triển khai theo pipeline xử lý dữ liệu realtime bao gồm:

**Kafka → Spark Streaming → Cassandra → Flask → ReactJS**

### Giải thích luồng dữ liệu

1. **Kafka**: Tiếp nhận và truyền tải dữ liệu giá Bitcoin liên tục.
2. **Spark Streaming**: Nhận dữ liệu từ Kafka, xử lý, dự đoán giá bằng mô hình CNN-LSTM, và ghi kết quả vào Cassandra.
3. **Cassandra**: Lưu trữ dữ liệu đã xử lý theo thời gian thực.
4. **Flask**: Cung cấp API kết nối giữa backend và frontend.
5. **ReactJS**: Hiển thị biểu đồ giá Bitcoin realtime cho người dùng.

---

## 4. Hạ tầng Databricks

Bên cạnh mô hình thủ công, hệ thống được triển khai thử nghiệm trên **Databricks** nhằm:

- Tối ưu quy trình huấn luyện mô hình và quản lý dữ liệu.
- Kết hợp công nghệ **Spark** và **MLflow** để theo dõi, huấn luyện và triển khai mô hình học máy.
- Mở rộng khả năng xử lý dữ liệu lớn và realtime trên nền tảng đám mây.

---

## Kết luận

Dự án thể hiện quy trình đầy đủ từ huấn luyện mô hình học sâu đến triển khai hệ thống realtime.  
Pipeline kết hợp giữa **Kafka**, **Spark Streaming**, **Cassandra**, **Flask**, và **ReactJS** mang lại khả năng xử lý dữ liệu liên tục và trực quan hóa kết quả dự đoán giá Bitcoin theo thời gian thực.
