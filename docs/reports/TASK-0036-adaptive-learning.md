# TASK-0036 — Quy tắc Adaptive Learning

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/adaptive-learning-rules / ee0b8f24ff809083fd4782d901d6bcc1996ca031 (nhánh feat/learning-history-storage, PR #8).
- Phạm vi: AD-01–AD-04, thứ tự phiên ôn và kiểm thử liên quan. Không duyệt nội dung hoặc sửa tài sản 3D.
- Tổng thể: PARTIAL — kiểm thử tự động đạt; chưa nghiệm thu thủ công trên web.

## Executive summary

Cập nhật core rules dùng chung cho server và demo: sai đưa vào ôn, sai liên tiếp tăng ưu tiên, hai lần ôn đúng giảm ưu tiên và giãn lịch, danh sách riêng theo userId và thời điểm. Thứ tự câu hỏi trong phiên ôn tuân theo danh sách ưu tiên.

## Initial repository status

Nhánh feat/learning-history-storage ở ee0b8f2; PR #8 đang chờ review. Có tệp chưa theo dõi docs/reports/TASK-0016-thao-sign-metadata.md của người dùng; giữ nguyên. Origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, npm 10.9.8, React 19.3.1, Vite 8.3.8. Không có thay đổi tệp Blender/GLB.

## Implemented changes

- Tách wrongStreak (số sai liên tiếp, về 0 ngay khi đúng) và priority (giữ đến khi ôn đúng hai lần); bản ghi cũ chưa có priority lấy wrongStreak làm giá trị ban đầu.
- Lịch demo sau hai/ba/bốn lần ôn đúng là 1/3/7 ngày; tiếp tục giữ 7 ngày. Đây chỉ là chính sách thử nghiệm, chưa kiểm chứng hiệu quả sư phạm.
- Sắp theo priority, thời điểm thực và signId; lọc theo userId, bao gồm đúng thời điểm đến hạn. Xử lý ngày null nếu vẫn cần ôn.
- Hiển thị thời điểm chưa có hợp lệ và dùng thứ tự danh sách trong phiên quiz.
- Cập nhật hợp đồng và kiểm thử core/API. Danh mục vẫn tuân thủ cơ chế duyệt học liệu hiện tại.

## Created and modified files

- apps/web/src/features/adaptive/history.ts, types.ts
- apps/web/src/features/quiz/QuizPage.tsx, apps/web/src/features/review/ReviewPage.tsx
- apps/web/tests/adaptive-rules.test.ts, tools/tests/accounts.test.mjs
- docs/contracts/adaptive-contract.md, docs/reports/TASK-0036-adaptive-learning.md

## Commands actually executed

```text
git status --short --branch
git switch -c feat/adaptive-learning-rules
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
node --test tools/tests/accounts.test.mjs
npm run build
git diff --check
```

Lint có một lần FAIL do biến test không dùng, đã sửa và chạy lại PASS. Build có cảnh báo chunk lớn hơn 500 kB.

## Test matrix

| Check | Evidence | Status |
|---|---|---|
| Typecheck và lint | Các lệnh trên sau sửa | PASS |
| Bốn luật, giãn lịch, timezone, dữ liệu cũ | adaptive-rules.test.ts; tổng 19 web tests | PASS |
| API hai tài khoản và hai lượt ôn đúng | accounts.test.mjs, SQLite trong bộ nhớ | PASS |
| Build | Vite build | PASS |
| Toàn bộ 22 test case thủ công | Chưa chạy/điền kết quả | NOT YET TESTED |
| Luồng web với học liệu được duyệt | Chưa có nghiệm thu thủ công | NOT YET TESTED |
| Hiệu quả sư phạm | Chưa có nghiên cứu và chuyên gia kiểm chứng | NOT YET TESTED |

## Evidence and generated artifacts

Các tệp test nêu trên; không có ảnh/video kiểm thử trình duyệt. Không tuyên bố nội dung ký hiệu đã được xác minh.

## Known issues and limitations

Chính sách ưu tiên và giãn lịch là quy ước demo để nhóm review. Chưa kiểm thử UI đầu-cuối, chưa thực hiện đầy đủ các ca validation/storage trong hợp đồng. PR #8 là nhánh nền: nếu tạo PR vào main trước khi PR #8 được merge, diff sẽ bao gồm phần lưu lịch sử. Backend test sử dụng SQLite trong bộ nhớ.

## Git branch and commit information

Report viết trước commit; hash cuối được ghi trong phản hồi. Chưa merge hoặc push.

## Outstanding blockers

Cần học liệu và câu hỏi được kiểm chứng trước khi nghiệm thu luồng học thật.

## Owner manual acceptance checklist

- [ ] Thử demo sai một và hai lần; xem thứ tự ưu tiên.
- [ ] Ôn đúng hai lần, xem mục được lùi lịch.
- [ ] Đăng nhập các tài khoản khác nhau, đối chiếu danh sách ôn riêng.
- [ ] Cùng nhóm xem lại mức ưu tiên và khoảng ngày demo.

## Next recommended tasks

Review chính sách và nghiệm thu web, sau đó đối chiếu bộ test case đã lập và ghi kết quả thực tế.
