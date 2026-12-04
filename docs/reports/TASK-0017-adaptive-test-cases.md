# TASK-0017 — Thiết kế test case adaptive (mã tạm)

- Ngày: 2026-12-04, Asia/Ho_Chi_Minh.
- Nhánh: `feat/thao-adaptive-test-cases`; base `main` tại `a7584a3`.
- Phạm vi: thiết kế test case cho AD-01–AD-04 và lịch sử liên quan; không triển khai hoặc khẳng định đã chạy adaptive.
- Trạng thái: PARTIAL — thiết kế sẵn sàng review, kết quả thực thi NOT YET TESTED.

## Bối cảnh và thay đổi

Đầu task, nhánh trước có báo cáo `docs/reports/TASK-0016-thao-sign-metadata.md` chưa được theo dõi; giữ nguyên. Tạo nhánh mới từ `main` và bổ sung `docs/qa/ADAPTIVE_TEST_CASES.md`: 22 trường hợp gồm bốn luật, biên thời gian, hai người, LocalStorage và validation. Hai cột kết quả thực tế và trạng thái để trống chờ chạy test. Không sửa dữ liệu, mã ứng dụng hoặc binary.

## Môi trường, lệnh và bằng chứng

- Git trên Windows; Node v22.23.1 và npm 10.9.8 đã được ghi nhận ở task trước, không cần chạy ứng dụng cho task thiết kế tài liệu.
- Đã đọc `AGENTS.md`, `docs/workflows/AGENT_TASK_PROTOCOL.md`, `docs/contracts/adaptive-contract.md` và `apps/web/src/features/adaptive/types.ts`.
- `git status --short --branch`, `git branch --list`, `git switch -c feat/thao-adaptive-test-cases main`: đã chạy.
- `git diff --check`: xem kết quả kiểm tra cuối task.
- Kiểm thử adaptive, UI, LocalStorage, chuyên môn nội dung: NOT YET TESTED. Bảng test case là kế hoạch, không phải bằng chứng kết quả.

## Giới hạn và bàn giao

- Công thức priority, khoảng ngày demo, tiêu chí cần ôn khi chưa có due date và chính sách migration chưa được chốt; tài liệu không tự đặt giá trị.
- Task ID là tạm và chờ nhóm xác nhận. Giữ report TASK-0016 ngoài phạm vi task này.
- [ ] Thảo và Nhật review các case và thống nhất các điểm còn mở.
- [ ] Sau khi xây dựng core và adapter, chuyển các case thành test thực thi, ghi kết quả và bằng chứng.
- [ ] Chỉ dùng nội dung đã được duyệt trong kiểm thử người dùng theo quy trình dự án.

Việc tiếp theo đề xuất: triển khai lịch sử học và các luật adaptive theo hợp đồng. Không tự bắt đầu nhiệm vụ tiếp theo.
