# TASK-0062 — Gỡ mục Luyện cùng Linh

- Ngày 16/12/2026, Asia/Saigon.
- Nhánh `fix/task-0059-practice-lessons`, base `3cd079a`, remote `origin`.
- Trạng thái `PASS` cho phạm vi triển khai và kiểm tra tự động.

## Tóm tắt và phạm vi

Gỡ trang luyện bản mẫu S001, thẻ nhiệm vụ trên trang Phiêu lưu và các liên kết đến bản mẫu trong Luyện tập và Hướng dẫn. Hai URL cũ chuyển về `/phieu-luu` cho cả khách và người đã đăng nhập. Các bài học 3D, bài kiểm tra nhận biết, lịch ôn và dữ liệu XP đã lưu tiếp tục được sử dụng.

## Trạng thái ban đầu và môi trường

Nhánh cục bộ có hai commit nhiều hơn `origin`. Tệp ngoài Git `docs/reports/TASK-0016-thao-sign-metadata.md` đã có sẵn. Môi trường Windows có Git 2.46.0, Node 22.23.1, npm 10.9.8 và Vite 8.3.8. Vite trên cổng 5176 chạy với Node 24.24.0. Kiểm tra trình duyệt dùng Edge và cơ sở dữ liệu SQLite tạm cho bản preview.

## Tệp thay đổi

- `apps/web/src/app/AppRoutes.tsx` và `apps/web/src/app/App.tsx` cập nhật chuyển hướng và bỏ breadcrumb riêng của trang cũ.
- `apps/web/src/features/anime/AnimePage.tsx` gỡ trang và thẻ nhiệm vụ. Khi chưa có bài hoặc lịch ôn đến hạn, liên kết Bài học là hành động chính.
- `apps/web/src/features/learner/LearnerPages.tsx` gỡ thẻ và liên kết bản mẫu, đồng thời cập nhật nội dung hồ sơ khách.
- `apps/web/src/features/lessons/LessonPage.tsx` dùng nút hoàn thành dành cho bài học.
- `apps/web/src/styles/anime.css` bỏ các quy tắc CSS riêng của trang và thẻ nhiệm vụ đã gỡ.

## Lệnh đã chạy

```powershell
npm.cmd run lint
npm.cmd run build
$env:TZ = 'Asia/Ho_Chi_Minh'; npm.cmd test
git diff --check
```

Chạy kiểm tra điều hướng bằng `node --input-type=module -`, sử dụng phần kết nối DevTools trong `tools/test-technical-viewer.mjs`. Kịch bản kiểm tra Vite đang chạy ở cổng 5176 và mở thêm Vite preview với SQLite tạm để kiểm tra phiên đã đăng nhập.

## Ma trận kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Lint, build và kiểm thử | Mã thoát 0, gồm 30 kiểm thử Node và 30 kiểm thử Vitest. | PASS |
| URL cũ | Edge xác nhận cả hai URL về `/phieu-luu` trong phiên khách và phiên đã đăng nhập. | PASS |
| Luyện tập và Hướng dẫn | Edge xác nhận Luyện tập chỉ còn các lối vào kiểm tra nhận biết và lịch ôn. Hướng dẫn vẫn có phần quan sát ký hiệu. | PASS |
| Bài học và XP | Edge xác nhận trang bài học có nút hoàn thành và trang Tiến độ vẫn đọc 20 XP từ một lượt luyện kỹ thuật đã lưu. | PASS |
| Nghiệm thu của người dùng | Kiểm tra trên trình duyệt mà người dùng đang mở. | NOT YET TESTED |

## Giới hạn và Git

Vite báo cảnh báo kích thước gói JavaScript trên 500 kB. Báo cáo được ghi trước commit. Kết quả kiểm tra nằm trong đầu ra lệnh, không sinh tệp nhị phân trong repository.

## Nghiệm thu thủ công

- [ ] Tải lại địa chỉ cũ và xác nhận ứng dụng trở về trang Phiêu lưu cùng Linh.
- [ ] Mở Luyện tập và xác nhận có thể vào Kiểm tra nhận biết hoặc Ôn theo lịch.

## Bước tiếp theo

Nghiệm thu theo hai mục trên.
