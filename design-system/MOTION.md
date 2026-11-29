# Quy chuẩn chuyển động Anime

| Thành phần | Chuyển động | Điều kiện |
|---|---|---|
| Nút và lựa chọn | Nhấn 120ms, nhả với đường cong bật nhẹ | Khi kích hoạt |
| Chuyển trang | Hiện dần 220ms | Trang không có trình xem ký hiệu |
| Thẻ | Hiện lần lượt, cách nhau 65ms | Khi mở trang Anime |
| Tiến độ | Thanh giá trị cập nhật 420ms | Khi hiển thị tiến độ |
| Lời thoại | Gõ chữ theo bước, tối đa một lần mỗi lần mở | Văn bản đầy đủ sẵn cho trình đọc màn hình |
| Lấp lánh, confetti, lên cấp | Hiệu ứng ngắn chỉ ở thông báo thưởng | Khi hoàn thành, bên dưới trình xem |
| Linh ở chế độ nghỉ | Thở nhẹ, biểu cảm thân thiện và chớp mắt | Khi người dùng bật chế độ nghỉ |

Khi phát, tạm dừng hoặc tua ký hiệu, giữ nguyên tư thế và chuyển động đã biên soạn. Chế độ nghỉ tách khỏi clip. Khi bật `prefers-reduced-motion`, hiện ngay nội dung, bỏ hiệu ứng trang trí và tránh phát tự động. Trình xem giới hạn mật độ điểm ảnh và chỉ nạp mô hình 3D ở tuyến có trình xem.

Ở Phiêu lưu cùng Linh, ảnh Linh xuất hiện với lò xo nhẹ trong 500ms. Hai tia sao hiện lần lượt rồi nằm yên. Dòng nhiệm vụ hiện sau các thẻ học. Hiệu ứng này chỉ chạy ở trang giới thiệu, và dừng khi dùng Giảm hiệu ứng.

CSS trong `apps/web/src/styles/anime.css` dùng phần Spring In, Stagger và Confetti của Motion Ref để phản hồi khi chọn, xuất hiện thẻ và nhận thưởng. Lời thoại dùng một lớp hiển thị theo bước và một bản đầy đủ dành cho công nghệ hỗ trợ. Hiệu ứng lò xo dùng đường cong CSS có độ bật nhẹ. [Motion Ref](https://github.com/joepUI/motion-ref-skill)
