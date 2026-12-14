# TASK-0046 — Nối 18 câu với lịch sử và adaptive

- Ngày/múi giờ: 14/12/2026, Asia/Saigon.
- Nhánh/base: feat/recognition-adaptive-history / 2410b5c.
- Phạm vi: lưu kết quả 18 câu theo tài khoản, hiển thị tiến độ và danh sách ôn, áp dụng AD-01–AD-04. Không thay đổi trạng thái kiểm chứng hoặc tệp hoạt ảnh.
- Tổng thể: PASS cho luồng kỹ thuật đã kiểm tra; chờ người dùng nghiệm thu và kiểm chứng chuyên môn nội dung.

## Executive summary

Máy chủ chấm kết quả bộ 18 câu, cập nhật tiến độ theo tài khoản trong SQLite và bản sao LocalStorage. Câu sai được đưa vào danh sách ôn; chuỗi sai tăng ưu tiên và hai lượt ôn đúng liên tiếp dời lịch. Trang ôn tập, tiến độ và trang chủ hiển thị các ký hiệu liên quan. Không đánh dấu học liệu đã được kiểm chứng.

## Initial repository status

Nhánh main ở 2410b5c. Có docs/reports/TASK-0016-thao-sign-metadata.md chưa theo dõi của người dùng, được giữ nguyên. Origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, React 19.3.1, Vite 8.3.8, Edge headless và Playwright. Kiểm thử tích hợp dùng SQLite file tạm và tài khoản thử; không thao tác tài khoản hoặc cơ sở dữ liệu của người dùng. Không thay đổi file 3D.

## Implemented changes

- Thêm endpoint riêng `progress/recognition-answer`: chấm 18 câu trên máy chủ, dùng phiên tài khoản, transaction, khóa lượt trả lời để chống ghi trùng khi thử lại.
- Lưu entry userId/signId, streak, priority và lịch ôn như cơ chế hiện tại; ôn chỉ được chấp nhận khi ký hiệu đến hạn. Đáp án và trạng thái checked của học liệu không được tự phê duyệt.
- Giao diện gửi từng câu, báo lỗi khi không lưu được và giữ mã lượt khi thử lại; sau lượt làm có liên kết lịch ôn.
- Trang ôn nhận diện tên sáu ký hiệu, cho ôn lại theo cá nhân; tiến độ và hai dạng trang chủ nhận biết ký hiệu đến hạn. Không đánh đồng hồ sơ demo với tài khoản.
- `data/quizzes.json` và trạng thái xuất bản gốc được giữ nguyên; bộ 18 câu sử dụng luồng riêng khi catalog chưa có câu hỏi chính thức. Thông số 1/3/7 ngày vẫn là policy demo của dự án.

## Created and modified files

- apps/server/api.mjs
- apps/web/src/app/LearningState.tsx
- apps/web/src/features/quiz/{QuizPage,RecognitionQuestions}.tsx và draftQuestions.ts
- apps/web/src/features/review/ReviewPage.tsx
- apps/web/src/features/learner/LearnerPages.tsx
- apps/web/src/features/lessons/LessonPage.tsx
- apps/web/src/features/anime/AnimePage.tsx
- tools/tests/recognition-progress.test.mjs
- docs/reports/TASK-0046-recognition-adaptive-history.md

## Commands actually executed

```text
git switch -c feat/recognition-adaptive-history
node --test tools/tests/recognition-progress.test.mjs
npm run typecheck
npm run lint
npm run test
npm run build
node <temporary verify_recognition_adaptive.cjs>  # Edge headless, hai tài khoản thử, port 5184
node <temporary verify_quiz_18_saved.cjs>  # Edge headless, đủ 18 câu, port 5184
git diff --check
```

Một lượt typecheck đầu chỉ ra sai kiểu khi sửa liên kết trang hướng dẫn, đã khắc phục. Các lượt browser đầu chờ nhầm breadcrumb thay vì phiên tài khoản; script được sửa rồi chạy lại từ phiên riêng. Bản build có cảnh báo chunk lớn.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Typecheck, lint, build | Lệnh dự án | PASS |
| Toàn bộ test | 29 test Node và 26 test web | PASS |
| 18 câu và chấm điểm server | recognition-progress.test.mjs thử tất cả 18 câu | PASS |
| Không đăng nhập, input sai, chống ghi trùng | Test API, replay attempt | PASS |
| Bốn luật và tách hai tài khoản | Sai hai lần, ưu tiên tăng; ôn đúng hai lần, lịch lùi; người B độc lập | PASS |
| Đăng xuất/đăng nhập lại và mở lại SQLite file | Test API + browser, database thử | PASS |
| Giao diện 18 câu | Edge headless làm đủ 18 câu, một câu sai, 17/18, sáu entry được lưu | PASS |
| Trang chủ/tiến độ/lịch ôn | Test Edge cả hai giao diện trang chủ và hai tài khoản | PASS |
| Kiểm chứng đáp án/hoạt ảnh | Chưa có xác nhận chuyên môn | NOT YET TESTED |
| Người dùng tự nghiệm thu | Chờ người dùng thử trên máy | NOT YET TESTED |

## Evidence and generated artifacts

- tools/tests/recognition-progress.test.mjs là test tích hợp có thể chạy lại.
- Test browser chạy trong browser context và SQLite tạm, không sử dụng dữ liệu cá nhân; không có ảnh/video đính kèm.
- Kết quả cơ chế chấm điểm không chứng minh nội dung ngôn ngữ là chính xác.

## Known issues and limitations

Các câu và hoạt ảnh còn chờ kiểm chứng chuyên môn; kết quả được lưu theo yêu cầu người dùng dựa trên đáp án hiện tại, có thể cần điều chỉnh khi nội dung được duyệt. Dữ liệu lịch sử là trạng thái tổng hợp mới nhất theo từng ký hiệu, không phải danh sách hiển thị từng lượt trả lời. Nếu máy chủ mất kết nối, người dùng phải thử lưu lại. Backend dữ liệu hiện đặt trên máy chủ đang chạy; đồng bộ nhiều thiết bị phụ thuộc cùng máy chủ/cơ sở dữ liệu. Nếu catalog sau này có câu hỏi chính thức, luồng bài kiểm tra mặc định ưu tiên câu hỏi chính thức theo thiết kế có sẵn.

## Git branch and commit information

Báo cáo trước commit; hash cuối được ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Chưa có xác nhận chuyên môn của 18 câu và hoạt ảnh; user cần tự kiểm tra trải nghiệm thực tế.

## Owner manual acceptance checklist

- [ ] Đăng nhập A, trả lời sai một ký hiệu và mở lịch ôn.
- [ ] Ôn sai lần hai, sau đó ôn đúng hai lần và quan sát lịch.
- [ ] Đăng xuất, đăng nhập B; xác nhận lịch sử riêng.
- [ ] Đăng nhập lại A, xác nhận tiến độ được giữ.

## Next recommended tasks

Người dùng nghiệm thu, kiểm chứng nội dung và chia sẻ thay đổi với nhóm theo yêu cầu.
