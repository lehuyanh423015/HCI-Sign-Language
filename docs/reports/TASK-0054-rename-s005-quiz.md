# TASK-0054 — Đồng bộ tên Thương yêu trong câu hỏi nhận biết

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0054-rename-s005-quiz`, base `509a32c`, origin `lehuyanh423015/HCI-Sign-Language`
- Trạng thái PASS cho kiểm tra tự động

Bộ 18 câu dùng tên **Thương yêu** cho S005 ở bảy phương án và câu so sánh Q017, khớp với trang mô hình 3D. Nhãn dùng trong lịch ôn và tiến độ cũng lấy tên này. API chuẩn hóa tên cũ trong các phương án và tên được trích dẫn trong câu hỏi khi đọc bộ đã lưu, đồng thời giữ mã câu, mã đáp án và cách chấm.

Ban đầu workspace có báo cáo riêng `docs/reports/TASK-0016-thao-sign-metadata.md` đang ngoài Git. Môi trường Windows, Node 24.24.0, Vite 8.3.8. Diff chỉ gồm mã, kiểm thử và báo cáo, nên không cần tính hash tệp 3D.

- `apps/web/src/features/quiz/draftQuestions.ts` chứa nội dung mặc định và nhãn S005.
- `apps/server/api.mjs` dùng tên mới khi đọc một bộ đã lưu.
- `tools/tests/recognition-bank.test.mjs` kiểm tra bộ mặc định, một bản dữ liệu tên cũ đã lưu và việc chấm bài sau khi thay bộ.

| Kiểm tra | Kết quả |
|---|---|
| `npm.cmd test` | PASS. 30 kiểm thử Node và 27 kiểm thử web. |
| `git diff --check` và `git diff --exit-code -- assets blender data` | PASS. |
| `node ../../node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5176 --strictPort` tại `apps/web`, rồi HTTP HEAD `/quiz` | PASS. Máy chủ trả HTTP 200. |
| Xem câu hỏi trực tiếp trên trình duyệt | NOT YET TESTED. |

Bàn giao qua commit trên nhánh làm việc. Không có blocker cho thay đổi tên.

- [ ] Mở bài kiểm tra nhận biết và đối chiếu lựa chọn **Thương yêu** với mô hình S005.
