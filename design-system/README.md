# SignQuest — Anime Learning

## Phân tích dự án

React và React Router chia sẻ luồng tài khoản, danh mục bài đã duyệt, quiz và lịch ôn. Trình xem Three.js phát clip theo metadata của từng bài. Linh có GLB chứa VRM 0 và clip S001 dùng để xem trước kỹ thuật.

`/anime` là lối vào giao diện Anime. Lựa chọn giao diện áp dụng khi đi qua các tuyến học hiện có. Giao diện cổ điển có thể bật lại từ thanh trên cùng. Quyền truy cập, phân loại nội dung, API và dữ liệu JSON dùng chung.

## Quy chuẩn hình ảnh

- Nền #F8F5FF, tím #7955C7, lavender #D9C8FA, hồng #F6C3DC, chữ #342B48, xanh #168052, đỏ #BD384F và vàng #F8D98B. Nút chữ trắng dùng tím đậm để giữ tương phản.
- Be Vietnam Pro hỗ trợ tiếng Việt. Lucide dùng nét 2px. Khoảng cách theo bội số 4px, vùng bấm ưu tiên 44px, bán kính 12/20/28px, bóng tím nhẹ.
- Trang Anime đặt Linh và khung thoại làm điểm nhìn chính. Thẻ nhiệm vụ và tiến độ nằm bên dưới. Trang bài học ưu tiên khung nhân vật và điều khiển phát. Kích thước dưới 620px dùng một cột cho khối chính và thẻ.
- Dùng điều khiển HTML có nhãn, trạng thái bằng chữ và vòng viền focus. Trên điện thoại chuyển các khối sang một cột. Ảnh poster xuất từ mô hình Linh trong dự án.
- Token triển khai tại [tokens.css](tokens.css). Render giao diện dựa trên token ngữ nghĩa.

## Tiến độ

Mỗi bài được đánh dấu hoàn thành nhận 50 XP, mỗi ngày hoàn thành bản luyện kỹ thuật nhận 20 XP. Mỗi 100 XP tăng một cấp. Chuỗi ngày tính theo ngày địa phương, giữ chuỗi của hôm qua khi hôm nay chưa có hoạt động. Tiến độ bài học dùng danh mục đã duyệt. Huy hiệu và nhiệm vụ hiển thị điều kiện bằng chữ. Dữ liệu thưởng lưu theo hồ sơ trên thiết bị.

## Thành phần và hành vi

| Thành phần | Hành vi |
|---|---|
| Nút giao diện ở thanh trên cùng | Mở Anime hoặc quay lại Cổ điển, lưu lựa chọn |
| Khung thoại của Linh | Đọc được nguyên câu ngay từ đầu bằng công nghệ hỗ trợ |
| Nhiệm vụ | Liên kết đến nơi thực hiện, có trạng thái hoàn thành bằng chữ |
| Thanh XP và bài học | Có nhãn và giá trị cho trình đọc màn hình |
| Nút hoàn thành | Mở sau một lượt phát từ đầu đến cuối. Lượt đầu mặc định không lặp |
| Chế độ nghỉ | Kích hoạt trong trình xem Linh. Tắt khi trở về khung ký hiệu, phát lại hoặc tua |
