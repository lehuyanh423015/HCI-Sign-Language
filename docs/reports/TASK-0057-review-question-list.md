# TASK-0057 — Gộp câu hỏi ôn tập vào một lượt

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0057-review-question-list`, base `9277fb6`
- Phạm vi gồm màn hình ôn tập, lịch sử trả lời và cách chọn câu trong lượt ôn.
- Trạng thái PASS cho bộ kiểm thử và luồng trình duyệt với tài khoản thử.

## Tóm tắt

Trang Ôn tập hiển thị số câu và một nút bắt đầu. Người học làm lần lượt các câu trong cùng một lượt, xem kết quả đúng/sai sau mỗi câu và xem tổng điểm ở cuối. Tên ký hiệu nằm ở trang Lịch sử trả lời riêng khi người học cần tra lại.

## Trạng thái ban đầu và môi trường

- `codex/task-0056-learning-streak` tại `9277fb6`, remote `origin` là `lehuyanh423015/HCI-Sign-Language`.
- `docs/reports/TASK-0016-thao-sign-metadata.md` là tài liệu ngoài Git của người dùng.
- Windows, Node 24.24.0, npm 10.9.8, Vite 8.3.8, Edge và Playwright. Bản phát triển mở ở cổng 5176.

## Thay đổi và tệp

- `apps/server/api.mjs` lưu mã câu và phiên bản bộ câu hỏi vào mỗi lượt nhận biết trong SQLite. `GET /api/progress/review` lấy câu có kết quả gần nhất là sai trong bộ hiện hành và thêm câu nhận biết cho ký hiệu đến lịch khi ký hiệu đó hết câu sai còn chờ. API trả câu hỏi và phương án. Đáp án do máy chủ dùng khi chấm.
- Các câu sai khác nhau cùng một ký hiệu đều có thể xuất hiện. Câu sai còn chờ vẫn trả lời được nếu các câu vừa làm đã dời lịch của ký hiệu. Lượt trả lời tiếp tục cập nhật tiến độ bằng các luật AD-01–04 hiện có.
- `apps/web/src/features/quiz/RecognitionQuestions.tsx` dùng giao diện trả lời chung để làm trọn lượt ôn và tải lại hàng đợi khi xem câu còn cần ôn. `apps/web/src/features/review/ReviewPage.tsx`, `apps/web/src/app/AppRoutes.tsx` và `apps/web/src/features/learner/LearnerPages.tsx` cập nhật lối vào và trang lịch sử.
- `tools/tests/recognition-progress.test.mjs` và `tools/tests/recognition-bank.test.mjs` kiểm tra câu sai theo tài khoản, nhiều câu chung ký hiệu, tiến độ cũ và trường hợp quản trị viên thay bộ câu hỏi.

## Lệnh và bằng chứng

```text
git switch -c codex/task-0057-review-question-list
git diff --check
$env:TZ='Asia/Ho_Chi_Minh'; npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Chạy trình duyệt bằng `node --input-type=module`, Vite preview, Playwright và Edge với SQLite `:memory:`. Gửi sai hai câu của một ký hiệu và một câu của ký hiệu khác, rồi ôn cả ba trong cùng một lượt. Kiểm tra tên ký hiệu chỉ hiển thị ở trang lịch sử khi mở trang đó.

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| API, quy tắc adaptive và khả năng tương thích với dữ liệu trước thay đổi | 30 kiểm thử Node | PASS |
| Kiểm thử web | 29 kiểm thử Vitest | PASS |
| Một nút bắt đầu, câu 1 đến 3 và điểm tổng ở cuối | Edge, kết quả ôn đúng 3/3 | PASS |
| Số câu được nạp lại sau khi kết thúc, lịch sử mở riêng | Edge, còn 1 câu đến lịch sau lượt thử | PASS |
| Lint và build | Mã thoát 0. Vite báo kích thước gói. | PASS |
| Tài khoản sử dụng thực tế | Chờ chủ tài khoản kiểm tra trên bản đang chạy. | NOT YET TESTED |

## Giới hạn và blocker

Dữ liệu cũ chỉ xác định được ký hiệu nên dùng câu nhận biết tương ứng khi đến lịch. Nếu phiên bản bộ câu hỏi đổi, lượt ôn áp dụng câu nhận biết trong bộ hiện hành cho tiến độ cũ. Không cần migration SQLite. Không có blocker kỹ thuật.

## Thông tin Git

Thay đổi cục bộ dựa trên `9277fb6`. Báo cáo được ghi trước commit, mã commit thực tế được ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Trả lời sai từ hai câu trong phần nhận biết rồi vào Ôn tập.
- [ ] Xác nhận màn hình đầu hiển thị số câu. Bấm bắt đầu một lần và dùng “Câu tiếp theo” cho cả lượt.
- [ ] Mở Lịch sử trả lời để xem kết quả gần nhất theo ký hiệu.

## Bước tiếp theo

Chủ tài khoản duyệt luồng ôn tập trên bản cục bộ.
