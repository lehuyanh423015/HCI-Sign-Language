# TASK-0061 — Bài học 3D rộng toàn vùng nội dung

- Ngày 16/12/2026, Asia/Saigon.
- Nhánh `fix/task-0059-practice-lessons`, base `b5b86ec`, remote `origin`.
- Phạm vi gồm trang chi tiết bài học, thứ tự các hành động và bố cục trên màn hình nhỏ.

## Thay đổi

- `apps/web/src/features/lessons/LessonPage.tsx` bỏ thẻ thông tin ký hiệu. Trình xem nằm trên cùng của phần học thực hành, tiếp theo là nút hoàn thành, nút kiểm tra nhận biết khi có câu hỏi và nhóm liên kết chuyển bài.
- `apps/web/src/styles/learning.css` mở rộng riêng trang chi tiết bài học đến hết phần nội dung. Hàng cuối đặt bài trước bên trái, thư viện ở giữa và bài sau bên phải. Các nút xếp dọc trên màn hình hẹp và có vùng bấm tối thiểu 44 px.

## Trạng thái ban đầu và môi trường

- Nhánh cục bộ có một commit nhiều hơn `origin`. Tệp ngoài Git `docs/reports/TASK-0016-thao-sign-metadata.md` đã có sẵn.
- Windows, Git 2.46.0, Node 22.23.1, npm 10.9.8 và Vite 8.3.8. Bản xem trước chạy bằng Node 24.24.0.

## Lệnh đã chạy

```powershell
npm.cmd run lint
npm.cmd run build
$env:TZ = 'Asia/Ho_Chi_Minh'; npm.cmd test
git diff --check
git diff --cached --check
```

Chạy bản Vite preview với kho SQLite tạm bằng `node --input-type=module -`, dùng phần kết nối Edge từ `tools/test-technical-viewer.mjs` để kiểm tra trang bằng tài khoản thử.

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Lint, build và kiểm thử | Mã thoát 0. Có 30 kiểm thử Node và 30 kiểm thử Vitest. Vite cảnh báo gói JavaScript lớn hơn 500 kB. | PASS |
| Bố cục và thứ tự thao tác | Edge ở 1920 px và 320 px. Khung 3D rộng bằng nội dung bài, các nút theo thứ tự yêu cầu và trang 320 px vừa khung. | PASS |
| Hoàn thành và nhận biết | Xem trọn bài S002, nhận 50 XP, mở phần nhận biết của S002 và tải lại bài để xác nhận trạng thái hoàn thành đã lưu. | PASS |
| Điều hướng | Mở bài sau bằng Enter, mở bài trước và thư viện. Nút ở bài đầu và bài cuối dẫn đến các đích có sẵn. | PASS |
| Nghiệm thu của người dùng | Kiểm tra trực tiếp trên thiết bị của người dùng. | NOT YET TESTED |

Ảnh `lesson-full-desktop.png` và `lesson-full-mobile.png` nằm trong thư mục hình ảnh của phiên làm việc.

## Git và giới hạn

Báo cáo được ghi trước commit. Bố cục rộng toàn phần bên trong vùng nội dung của ứng dụng. Kiểm tra tự động dùng dữ liệu học liệu hiện có và tài khoản thử.

## Nghiệm thu thủ công

- [ ] Mở bài “Cảm ơn” trên máy tính và xác nhận khung 3D rộng bằng vùng nội dung trang.
- [ ] Cuộn xuống qua nút hoàn thành và kiểm tra nhận biết. Thử mở bài trước, thư viện và bài sau bằng các nút cuối trang.
- [ ] Trên điện thoại, xác nhận ba nút điều hướng xếp dọc và bấm được phía trên thanh điều hướng ứng dụng.

## Bước tiếp theo

Duyệt bố cục trên thiết bị của người dùng theo các mục nghiệm thu.
