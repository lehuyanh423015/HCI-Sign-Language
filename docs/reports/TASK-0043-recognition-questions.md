# TASK-0043 — Hiển thị 18 câu kiểm tra nhận biết

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/recognition-quiz-preview / e8da517.
- Phạm vi: hiển thị 18 câu do người dùng đã soạn trên web, theo yêu cầu không gắn nhãn trong giao diện. Không xác nhận nội dung đã được chuyên gia kiểm chứng.
- Tổng thể: PARTIAL — luồng 18 câu và điểm trong lượt đã kiểm thử; lịch sử và adaptive cho bộ này chưa tích hợp, nội dung còn chờ chuyên môn đối chiếu.

## Executive summary

Khi chưa có câu hỏi chính thức trong catalog, Luyện tập → Kiểm tra nhận biết hiển thị 18 câu: sáu câu xem hoạt ảnh, sáu câu tình huống, sáu câu so sánh hai hoạt ảnh. Có chọn Linh/Khang, phản hồi đúng/sai, tổng điểm và làm lại. Người dùng yêu cầu hiển thị không có nhãn trong giao diện.

## Initial repository status

main e8da517; tài liệu 18 câu trước đó nằm trên nhánh feat/draft-quiz-questions. Tệp docs/reports/TASK-0016-thao-sign-metadata.md chưa theo dõi của người dùng được giữ nguyên. Remote origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, React 19.3.1, Vite 8.3.8, Edge headless với Playwright. Browser test dùng SQLite và tài khoản thử riêng. Tài sản 3D nguồn không bị chỉnh sửa.

## Implemented changes

- Chuyển 18 câu từ tài liệu đã soạn thành dữ liệu riêng cho trình kiểm tra; liên kết câu so sánh với hai mã hoạt ảnh.
- Hiển thị câu, các lựa chọn và nút xem kết quả; hỗ trợ phát hoạt ảnh theo nhân vật Linh/Khang.
- Tính điểm tạm trong lượt, không ghi câu trả lời vào SQLite, LocalStorage hoặc lịch ôn adaptive. Màn hình cho biết kết quả chưa lưu.
- Khi catalog có câu hỏi chính thức, luồng cũ sử dụng câu hỏi đã được xuất bản. Không đánh dấu học liệu hay câu hỏi là approved, không sửa data/quizzes.json.

## Created and modified files

- apps/web/src/features/quiz/RecognitionQuestions.tsx
- apps/web/src/features/quiz/draftQuestions.ts
- apps/web/src/features/quiz/QuizPage.tsx
- apps/web/src/features/learner/LearnerPages.tsx
- apps/web/src/styles/learning.css
- apps/web/tests/recognition-questions.test.ts
- docs/qa/QUIZ_DRAFT_6_SIGNS.md
- docs/reports/TASK-0043-recognition-questions.md

## Commands actually executed

```text
git switch -c feat/recognition-quiz-preview
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
npm run build
npm run validate:data
node <temporary verify_quiz_18.cjs>  # Playwright, Edge headless, server 5180, tài khoản thử
git diff --check
```

Hai lượt script đầu có vấn đề locator hoặc thao tác đăng ký trước khi trang render; được sửa và chạy lại. Lượt cuối hoàn thành 18 câu. Build có cảnh báo chunk lớn hơn 500 kB.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Typecheck, lint và build | Các lệnh trên | PASS |
| Test web | 6 tệp, 20 test | PASS |
| Bộ câu hỏi | 18 mã, 3 dạng trên mỗi ký hiệu, đáp án và clip so sánh hợp lệ | PASS |
| Luồng trình duyệt | Làm 18 câu với một câu sai, kết quả 17/18; làm lại hoạt động | PASS |
| Trình xem 3D | Q001, Q002, Q006, Q013, Q018 tải; chuyển nhân vật thành công | PASS |
| API progress | Entries rỗng sau lượt test; bộ này không ghi lịch sử | PASS |
| Độ đúng ngôn ngữ, nguồn và nội dung | Chưa có người kiểm chứng | NOT YET TESTED |
| Adaptive/lịch sử cho bộ 18 câu | Chưa tích hợp | NOT YET TESTED |
| Người dùng tự xem trên web | Chờ người dùng nghiệm thu | NOT YET TESTED |

## Evidence and generated artifacts

Code và test ở các file trên. Không có ảnh/video hay khẳng định về chất lượng động tác. Tài liệu nguồn ghi các mốc video và biến thể còn chờ xác nhận.

## Known issues and limitations

Đáp án, gợi ý và hoạt ảnh chưa được chuyên gia kiểm chứng; user chủ động yêu cầu thêm web và không gắn nhãn. Câu tình huống chỉ kiểm tra hiểu ý nghĩa; câu so sánh tải hai viewer và có thể chậm tùy thiết bị. Các cảnh báo xương má trên Khang là cảnh báo đã ghi nhận ở native handoff. Bộ 18 câu chỉ xuất hiện khi catalog chưa có câu hỏi chính thức; điểm trong lượt không lưu. Người dùng đã được thông báo về giới hạn này trong giao diện.

## Git branch and commit information

Report trước commit; hash cuối ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Cần xác minh chuyên môn trước khi coi đây là học liệu đã duyệt; cần quyết định và thực hiện tích hợp lịch sử/adaptive khi nhóm sẵn sàng.

## Owner manual acceptance checklist

- [ ] Đăng nhập, vào Luyện tập → Bắt đầu kiểm tra và thử 18 câu.
- [ ] Đối chiếu nội dung và lựa chọn với hoạt ảnh; ghi câu cần sửa.
- [ ] Nhờ người kiểm chứng xem nguồn, hoạt ảnh, biến thể và gợi ý.

## Next recommended tasks

Người dùng góp ý từng câu; kiểm chứng và sau đó tích hợp dữ liệu đã duyệt với lịch sử/adaptive.
