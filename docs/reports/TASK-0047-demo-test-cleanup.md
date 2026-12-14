# TASK-0047 — Sửa test demo và dọn mã không dùng

- Ngày/múi giờ: 14/12/2026, Asia/Saigon.
- Branch/base: `fix/demo-test-cleanup`, `74b5e61` (main).
- Phạm vi: thêm đăng nhập tài khoản thử vào test trình duyệt TC-W01–TC-W07, cập nhật hướng dẫn, xóa hai file mã không được sử dụng và CSS chỉ phục vụ placeholder đó. Giữ demo và dữ liệu 3D.
- Trạng thái: PASS cho các kiểm tra đã chạy; chưa kiểm tra trực quan bởi chủ dự án.

## Trạng thái ban đầu

`main` đồng bộ `origin/main` tại `74b5e61`; có file chưa theo dõi `docs/reports/TASK-0016-thao-sign-metadata.md` của người dùng, được giữ nguyên. Trước khi sửa, test demo bị chuyển sang trang đăng nhập vì kịch bản thiếu bước đăng nhập.

## Môi trường và thay đổi

Windows, Node 24.24.0, Vite 8.3.8, Microsoft Edge headless và Playwright. Kịch bản `tools/tests/adaptive-web.browser.cjs` nhận thông tin tài khoản thử qua biến môi trường rồi đăng nhập trước khi chạy các ca. `docs/qa/ADAPTIVE_TEST_CASES.md` hướng dẫn đăng nhập và giữ các kết quả lịch sử. Xóa `apps/web/src/services/data.ts` và `apps/web/src/components/viewer/ViewerPlaceholder.tsx` vì không có tham chiếu sử dụng; dọn riêng các CSS liên quan trong `apps/web/src/styles/global.css`. Không đổi chức năng demo hay file 3D.

## Lệnh và kết quả kiểm tra

| Lệnh / kiểm tra | Kết quả |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run test` | PASS: 29 ca Node và 26 ca web |
| `npm run build` | PASS; Vite cảnh báo kích thước bundle lớn hơn 500 kB |
| `npm run sync:technical-assets:check` | PASS; các file GLB được cấu hình đồng bộ khớp hash |
| `node tools/tests/adaptive-web.browser.cjs` | PASS TC-W01–TC-W07 sau đăng nhập, dùng Edge headless, tài khoản thử và SQLite thử riêng trên cổng 5185 |
| `git diff --check` | PASS |
| Kiểm tra trực quan bởi người dùng | NOT YET TESTED |

Test trình duyệt dùng `TASK_TEST_EMAIL`, `TASK_TEST_PASSWORD`, `TASK_PLAYWRIGHT_PATH`, `TASK_BROWSER_PATH`, `TASK_WEB_BASE` trong môi trường; không ghi thông tin đăng nhập vào source. Hồ sơ A/B trong test là hồ sơ minh họa, không chứng minh tính tách biệt của các tài khoản thật. Máy chủ thử đã được dừng sau test. TC-W08–W10 không nằm trong lần chạy này.

## Bằng chứng và giới hạn

Kết quả 7 ca được ghi tại stdout phiên kiểm thử; hướng dẫn nằm ở `docs/qa/ADAPTIVE_TEST_CASES.md`. Kiểm tra đồng bộ 3D chỉ xác nhận các file trong cấu hình sync, không thay thế việc xem hoạt ảnh bằng mắt. Không có thay đổi file 3D trong diff. Cảnh báo bundle lớn là vấn đề riêng, chưa tối ưu trong task này.

## Git, blocker và bàn giao

- Branch: `fix/demo-test-cleanup`; commit cuối cùng được thông báo khi bàn giao vì hash chưa có tại thời điểm viết báo cáo.
- Blocker: không có đối với phạm vi đã chọn.
- [ ] Người dùng đăng nhập, mở `/demo` và xem thử phần mô phỏng.
- [ ] Người dùng xem lại mô hình 3D trên web nếu muốn xác nhận bằng mắt.
- Các đề xuất review còn lại chờ người dùng lựa chọn; không tự triển khai.
