# TASK-0063 — Chuyển Cài đặt vào thanh điều hướng

- Ngày 16/12/2026, Asia/Saigon.
- Nhánh `fix/task-0059-practice-lessons`, commit gốc `03dae78`, remote `origin`.
- Trạng thái `PASS` cho phạm vi thay đổi và kiểm tra tự động.

## Tóm tắt và phạm vi

Gỡ mục Ôn tập khỏi thanh điều hướng và chuyển nút bánh răng ở thanh trên cùng thành mục Cài đặt ngay sau Tiến độ. Trên điện thoại, Cài đặt nằm bên phải Tiến độ trong thanh điều hướng dưới. Nút Mở lịch ôn trong Luyện tập tiếp tục mở `/review`. Các tuyến và dữ liệu học tập nằm ngoài phạm vi thay đổi.

## Trạng thái ban đầu và môi trường

Nhánh cục bộ có ba commit nhiều hơn `origin`. Tệp ngoài Git `docs/reports/TASK-0016-thao-sign-metadata.md` đã có sẵn. Môi trường Windows dùng Git 2.46.0, Node 22.23.1, npm 10.9.8, Vite 8.3.8, Vitest 5.1.0 và Microsoft Edge.

## Thay đổi và tệp liên quan

- `apps/web/src/app/App.tsx` cập nhật danh sách điều hướng dùng chung cho máy tính và điện thoại, giữ nhãn Ôn tập trên đường dẫn phân cấp, và bỏ nút bánh răng khỏi thanh trên cùng.
- `apps/web/src/styles/anime.css` dọn kiểu dáng riêng của nút cũ.

## Lệnh đã chạy

```powershell
npm.cmd run lint
npm.cmd run build
$env:TZ = 'Asia/Ho_Chi_Minh'; npm.cmd test
git diff --check
```

Chạy kiểm tra trình duyệt bằng `node --input-type=module -` với phần kết nối DevTools từ `tools/test-technical-viewer.mjs`, Vite preview và cơ sở dữ liệu SQLite trong bộ nhớ.

## Ma trận kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Lint, build và kiểm thử | Mã thoát 0, gồm 30 kiểm thử Node và 30 kiểm thử Vitest. | PASS |
| Điều hướng ở 1280 px | Edge xác nhận Cài đặt có biểu tượng bánh răng, nằm dưới Tiến độ và được đánh dấu khi mở. Thanh trên cùng vẫn có menu tài khoản. | PASS |
| Đường vào lịch ôn | Bấm Mở lịch ôn từ Luyện tập mở `/review` và hiện nhãn Ôn tập ở đầu trang. | PASS |
| Điều hướng ở 320 px | Cài đặt ở sau Tiến độ, vùng bấm rộng ít nhất 44 px, và trang Cài đặt không tràn ngang. | PASS |
| Nghiệm thu của người dùng | Kiểm tra trên trình duyệt người dùng đang mở. | NOT YET TESTED |

## Giới hạn, Git và bằng chứng lưu trữ

Vite báo cảnh báo kích thước gói JavaScript trên 500 kB. Kết quả kiểm tra nằm trong đầu ra lệnh. Báo cáo được ghi trước commit. Không có thay đổi đối với tệp nhị phân và không có phần triển khai đang bị chặn.

## Nghiệm thu thủ công

- [ ] Xác nhận Cài đặt ở ngay dưới Tiến độ và thanh bên đã bỏ mục Ôn tập.
- [ ] Mở Cài đặt từ thanh điều hướng và mở lịch ôn từ Luyện tập.

## Bước tiếp theo

Nghiệm thu trên giao diện người dùng.
