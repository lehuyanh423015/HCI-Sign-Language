# TASK-0020 — Xem chung sáu bản dựng (mã tạm)

- Ngày: 2026-12-08, Asia/Ho_Chi_Minh.
- Nhánh: `feat/sign-preview-integration`; nguồn `review/mien-signs` tại `5d616cf` và `main` tại `6383361`, merge `44eed48`.
- Phạm vi: gộp trên nhánh tích hợp riêng và mở bản xem kỹ thuật S001–S006. Không chỉnh binary hoặc duyệt ngôn ngữ.
- Trạng thái: PARTIAL — có thể xem cục bộ; còn review thủ công và kiểm chứng ngôn ngữ.

## Thay đổi

- Trang `technical-sign-preview` có lựa chọn S002 và S003, dùng hai GLB staging trên Master Avatar. S001, S004–S006 vẫn có Linh/Khang như nhánh Miền. Các lựa chọn Master/Linh/Khang phản ánh đúng tài sản hiện có, không giả lập bản Linh/Khang cho S002/S003.
- `tools/sync-technical-assets.mjs` đồng bộ hai GLB mới vào technical public; kiểm tra danh sách sáu mục trong `apps/web/tests/App.test.tsx`.
- Giữ nguyên report TASK-0016 chưa tracked từ trước; không sửa các nhánh nguồn, không push.

## Môi trường, lệnh và kiểm tra

- Node bundled 24.22.3, Windows. Các binary nguồn giữ nguyên.
- `git fetch origin`, `git switch -c feat/sign-preview-integration`, `git merge --no-edit main`: PASS, không xung đột.
- `node tools/sync-technical-assets.mjs`: PASS; `inspectGlb` xác nhận mesh, skin và clip cho S001 trên hai avatar, S002/S003, S004–S006 trên hai avatar: PASS.
- Vitest `apps/web/tests/App.test.tsx`: PASS 5 test; TypeScript build và ESLint các tệp sửa: PASS.
- Browser: S001, S002, S003, S004/Khang, S005/Khang và S006 trên Khang/Linh hiện trạng thái sẵn sàng với đúng clip: PASS. Các tổ hợp Linh còn lại chưa kiểm thủ công trong browser: NOT YET TESTED.
- Visual/linguistic review và kiểm thử người học: NOT YET TESTED; tất cả là bản nháp kỹ thuật.

## Giới hạn và bàn giao

- S002–S003 hiện chỉ có bản Master; cần retarget và kiểm tra riêng nếu muốn Linh/Khang.
- [ ] Thảo tự xem sáu ký hiệu, hai avatar khi có, kiểm tra 1×/0,5× và góp ý cho nhóm.
- [ ] Nhóm review tích hợp, bản quyền và nội dung ngôn ngữ trước khi sử dụng làm học liệu.
- [ ] Cân nhắc phối hợp owner trước khi gộp/chia sẻ nhánh; mã task là tạm.

## Git

Merge trên nhánh tích hợp cục bộ; chưa push hoặc gộp vào main. Commit nội dung tạo sau báo cáo này.
