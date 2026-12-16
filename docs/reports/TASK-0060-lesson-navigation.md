# TASK-0060 — Đưa nút điều hướng vào cột phải của bài học

- Ngày 16/12/2026, Asia/Saigon.
- Nhánh `fix/task-0059-practice-lessons`, base `9d66023`, remote `origin`.
- Phạm vi gồm bố cục trang bài học và nội dung thẻ “Thông tin ký hiệu”.
- Trạng thái PASS cho build, lint, kiểm thử tự động và kiểm tra giao diện bằng trình duyệt.

## Tóm tắt thay đổi

- `apps/web/src/features/lessons/LessonPage.tsx` bỏ câu ghi chú chờ kiểm chứng khỏi thẻ thông tin. Thông tin nguồn và liên kết kiểm tra nhận biết vẫn dùng dữ liệu hiện tại. Các nút chuyển bài nằm ngay dưới thẻ. Vùng hoàn thành bài nằm cùng cột với trình xem 3D.
- `apps/web/src/styles/learning.css` dùng kiểu nút chính cho bài tiếp theo, viền cho nút về thư viện và bài trước. Các nút rộng bằng cột, có biểu tượng kèm nhãn và vùng bấm tối thiểu 44 px. Bố cục xếp một cột trên màn hình hẹp.

## Trạng thái ban đầu và môi trường

- `docs/reports/TASK-0016-thao-sign-metadata.md` là tệp ngoài Git có sẵn trong checkout.
- Windows, Git 2.46.0, Node 22.23.1, npm 10.9.8 và Vite 8.3.8. Có sẵn Node 24.24.0 cho bản xem trước.

## Lệnh đã chạy

```powershell
npm.cmd run lint
npm.cmd run build
$env:TZ = 'Asia/Ho_Chi_Minh'; npm.cmd test
git diff --check
git diff --cached --check
```

Chạy script Node 24 bằng `node --input-type=module -`, mở bản Vite preview với kho SQLite tạm và dùng phần kết nối Edge từ `tools/test-technical-viewer.mjs`.

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Lint và build | Mã thoát 0. Vite cảnh báo gói JavaScript lớn hơn 500 kB. | PASS |
| Kiểm thử tự động | 30 kiểm thử Node và 30 kiểm thử Vitest đều qua. | PASS |
| Trình duyệt ở 1440 px và 320 px | Cột phải hiện dưới thẻ thông tin, bố cục 320 px xếp dọc trong khung. Nút cao ít nhất 44 px. | PASS |
| Điều hướng bài học | Dùng Enter mở S002 từ S001. Nút bài trước mở lại S001. Nút về thư viện mở danh sách. Bài cuối có nút về thư viện và bài trước. | PASS |
| Nghiệm thu của người dùng | Kiểm tra trực tiếp trên thiết bị của người dùng. | NOT YET TESTED |

Ảnh kiểm tra `lesson-desktop.png` và `lesson-mobile.png` nằm trong thư mục hình ảnh của phiên làm việc.

## Thông tin Git và giới hạn

Thay đổi cục bộ trên nhánh đang dùng cho bài thực hành. Báo cáo được ghi trước commit. Phạm vi kiểm tra là giao diện và điều hướng của trang bài học.

## Nghiệm thu thủ công

- [ ] Mở bài “Xin chào” trên máy tính, tìm “Bài tiếp theo · Cảm ơn” và “Về thư viện” ngay dưới thẻ thông tin ở cột phải.
- [ ] Trên điện thoại, cuộn đến thẻ thông tin và thử chuyển bài, về thư viện bằng các nút xếp dọc.

## Bước tiếp theo

Nhóm có thể dùng danh sách nghiệm thu trên khi duyệt giao diện.
