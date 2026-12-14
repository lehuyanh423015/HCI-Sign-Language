# TASK-0049 — Trộn câu hỏi và thay bộ trong quản trị

- Ngày/múi giờ: 14/12/2026, Asia/Saigon; branch `feat/quiz-shuffle-admin-bank`, base `7cb9501`.
- Mục tiêu: dùng bộ 18 câu hiện có cho màn nhận biết, cho phép người học trộn thứ tự và quản trị viên thay nguyên bộ; giữ lịch sử và adaptive.
- Phạm vi không bao gồm sửa hoạt ảnh, dữ liệu 3D hoặc phần mô phỏng; không tự thay đổi hồ sơ kiểm chứng ký hiệu.
- Trạng thái: PASS các kiểm tra đã chạy; người dùng chưa tự nghiệm thu.

## Ban đầu và môi trường

`main` đồng bộ `origin/main`; có file riêng chưa theo dõi `docs/reports/TASK-0016-thao-sign-metadata.md` được giữ nguyên. Môi trường Windows, Node 24.24.0, Vite 8.3.8, Edge headless/Playwright; kiểm thử web với SQLite và tài khoản thử riêng.

## Thay đổi

- `RecognitionQuestions.tsx`, `shuffleQuestions.ts`, `QuizPage.tsx`: dùng một bộ câu hỏi nhận biết, bật/tắt trộn trước khi bắt đầu; khi ôn giữ thứ tự ưu tiên adaptive. Không tự chuyển sang danh mục câu hỏi cũ khi có một câu khác được xuất bản.
- `api.mjs`, `store.mjs`, `LearningState.tsx`: mặc định dùng 18 câu hiện có; thay bộ được lưu trong bảng SQLite riêng, dùng quyền admin, kiểm tra toàn bộ trước giao dịch và kiểm tra phiên bản để tránh ghi đè/sử dụng bộ cũ. Tiến độ tiếp tục lưu theo tài khoản và ký hiệu. Bản cho người học không bao gồm trường đáp án từ API.
- `AdminPage.tsx`: trong quản trị học liệu > Câu hỏi, admin có thể sửa/dán danh sách JSON, lưu toàn bộ hoặc tải lại. Mỗi ký hiệu S001–S006 cần đúng một câu loại recognition để lịch ôn hoạt động; kiểm tra mã câu và các trường trước khi lưu.
- `recognition-bank.test.mjs`, `recognition-progress.test.mjs`, `shuffle-questions.test.ts`: kiểm thử trộn, quyền, dữ liệu, phiên bản và lưu kết quả.

## Lệnh và kết quả

| Kiểm tra | Kết quả |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run test` | PASS: 30 ca Node và 27 ca web |
| `node --test tools/tests/recognition-bank.test.mjs` | PASS, bao gồm thiếu/trùng câu recognition và bộ không đổi khi dữ liệu sai |
| `npm run build` | PASS; Vite cảnh báo bundle lớn hơn 500 kB |
| Edge headless + Playwright, server/cơ sở dữ liệu thử | PASS: bật trộn và vào bài 18 câu; admin thay bộ, người học thấy câu thay thế |
| Kiểm chứng nội dung bởi chuyên gia | NOT YET TESTED trong task này |

## Giới hạn và bàn giao

Giao diện thay bộ hiện dùng JSON và chỉ hỗ trợ ký hiệu S001–S006. Khi admin thay bộ trong lúc người học đang làm bài, lượt dùng phiên bản cũ được yêu cầu tải lại trang. Thay bộ không xóa lịch sử học tập, vốn gắn với mã ký hiệu. Danh mục câu hỏi cũ trong admin vẫn tồn tại riêng, không điều khiển bộ nhận biết đang dùng. Nội dung của bộ được nhóm xác định sử dụng; task này không tự xác nhận chuyên môn của hoạt ảnh.

- Nhánh `feat/quiz-shuffle-admin-bank`; commit được thông báo khi bàn giao. Chưa push/merge.
- Blocker: không có đối với phạm vi đã làm.
- [ ] Người dùng kiểm tra nút trộn và cách sửa bộ bằng tài khoản admin.
- Không tự bắt đầu task kế tiếp.
