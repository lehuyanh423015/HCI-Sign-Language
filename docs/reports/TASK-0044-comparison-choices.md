# TASK-0044 — Điều chỉnh lựa chọn so sánh hoạt ảnh

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/recognition-quiz-preview / c615347.
- Phạm vi: chỉnh sáu câu so sánh theo yêu cầu; không thay đổi hoạt ảnh hoặc danh mục bài học được duyệt.
- Tổng thể: PASS về kiểm thử logic và UI; nội dung vẫn chờ kiểm chứng chuyên môn.

## Executive summary

Bỏ “Cả hai hoạt ảnh” khỏi sáu câu so sánh, giữ ba lựa chọn. Hai câu Q015 và Q018 dùng hai hoạt ảnh khác với ký hiệu được hỏi, vì vậy “Không hoạt ảnh nào” là đáp án dự kiến đúng.

## Initial repository status

Nhánh feat/recognition-quiz-preview ở c615347; tệp không theo dõi docs/reports/TASK-0016-thao-sign-metadata.md của người dùng được giữ nguyên.

## Environment and dependencies

Windows; Node 24.24.0, React 19.3.1, Vite 8.3.8; Edge headless và Playwright. Kiểm thử browser dùng tài khoản và SQLite riêng. Không thay đổi asset 3D.

## Implemented changes

- Sáu câu Q013–Q018 có các lựa chọn chỉ hoạt ảnh 1, chỉ hoạt ảnh 2 và không hoạt ảnh nào.
- Q015 hiển thị S001/S002 và hỏi S003; Q018 hiển thị S005/S004 và hỏi S006.
- Đồng bộ tài liệu Markdown và file Word ngoài repository, giữ nguyên nội dung còn lại.
- Cập nhật test: các câu có đáp án không hoạt ảnh nào không được chứa ký hiệu mục tiêu, các câu còn lại phải khớp hoạt ảnh lựa chọn.

## Created and modified files

- apps/web/src/features/quiz/draftQuestions.ts
- apps/web/tests/recognition-questions.test.ts
- docs/qa/QUIZ_DRAFT_6_SIGNS.md
- docs/reports/TASK-0044-comparison-choices.md
- Ngoài repo: Du_thao_cau_hoi_6_ky_hieu.docx

## Commands actually executed

```text
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
node <temporary verify_quiz_18.cjs>  # Edge headless, 18 câu, tài khoản thử
python -   # kiểm tra lựa chọn dữ liệu/Markdown và file Word
python <documents/render_docx.py> <file> --output_dir <temporary directory>
git diff --check
```

Một lượt test đầu FAIL do test cũ vẫn yêu cầu bốn ID lựa chọn; đã sửa để đối chiếu đúng số lựa chọn và chạy lại đạt. Không dựng được ảnh trang Word do thiếu LibreOffice trong runtime.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Typecheck, lint | npm scripts | PASS |
| Test web | 20 test, gồm kiểm tra hai loại đáp án so sánh | PASS |
| Web 18 câu | Edge: một câu sai, 17/18 điểm; Q015 và Q018 chọn C được chấm đúng; 6 câu so sánh có 3 phương án | PASS |
| Markdown và Word | Kiểm tra cấu trúc, Word mở được | PASS |
| Bố cục từng trang Word | Thiếu LibreOffice | NOT YET TESTED |
| Kiểm chứng nội dung ký hiệu | Chưa có xác nhận chuyên môn | NOT YET TESTED |

## Evidence and generated artifacts

Các file liệt kê ở trên. Không có ảnh hoặc video trong đợt test. Các câu và hoạt ảnh chưa được kiểm chứng chuyên môn.

## Known issues and limitations

Điểm vẫn chỉ tính trong lượt, chưa nối lịch sử/adaptive. Nhóm cần đối chiếu nội dung ký hiệu và biến thể trước khi coi là học liệu đã duyệt. Bộ câu hỏi hiện xuất hiện khi catalog chưa có câu hỏi chính thức.

## Git branch and commit information

Báo cáo trước commit; hash cuối ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Chờ người dùng tự xem và phản hồi; chưa có người kiểm chứng chuyên môn.

## Owner manual acceptance checklist

- [ ] Mở các câu so sánh và xác nhận cách trình bày ba lựa chọn.
- [ ] Thử Q015/Q018 và xác nhận đáp án không hoạt ảnh nào.
- [ ] Ghi nhận và gửi nhóm kiểm chứng nội dung các hoạt ảnh.

## Next recommended tasks

Nhận phản hồi người dùng và điều chỉnh câu hỏi theo kết quả kiểm chứng.
