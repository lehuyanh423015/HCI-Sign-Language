# TASK-0035 — Lưu lịch sử học theo tài khoản

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/learning-history-storage / c574fa4.
- Phạm vi: lưu và khôi phục bản lịch sử theo userId trên LocalStorage; giữ SQLite làm nguồn chính. Không triển khai thêm luật adaptive hoặc duyệt học liệu.
- Tổng thể: PARTIAL — kiểm thử tự động đạt; chưa nghiệm thu giao diện trong trình duyệt.

## Executive summary

Tiến độ tài khoản đã đăng nhập tiếp tục ghi vào máy chủ và được sao lưu vào LocalStorage theo từng userId. Lúc mở phiên, trình duyệt đọc bản lưu riêng và thay thế bằng dữ liệu máy chủ sau khi tải thành công. Hồ sơ demo vẫn dùng khóa riêng như cũ. Trang ôn tập hiển thị thông tin lưu phù hợp với tài khoản.

## Initial repository status

Nhánh main ở c574fa4, origin là github.com/lehuyanh423015/HCI-Sign-Language. Có tệp chưa theo dõi docs/reports/TASK-0016-thao-sign-metadata.md của người dùng, được giữ nguyên.

## Environment and dependencies

Windows, Node v24.24.0 (runtime Codex), npm 10.9.8, React 19.3.1, Vite 8.3.8. Không thay đổi các tệp nguồn 3D.

## Implemented changes

Lịch sử lưu các trường userId, signId, correctStreak, wrongStreak, lastResult, lastReviewedAt và nextReviewAt. Bản LocalStorage được kiểm tra phiên bản và userId khi đọc/ghi. Nếu bản trên thiết bị hỏng thì bỏ qua; nếu không ghi được, ứng dụng thông báo và tiến độ đã ghi thành công vẫn nằm trên máy chủ. Không lưu câu trả lời offline hoặc đẩy bản thiết bị lên máy chủ.

## Created and modified files

- apps/web/src/features/adaptive/accountHistoryStorage.ts
- apps/web/src/app/LearningState.tsx
- apps/web/src/features/review/ReviewPage.tsx
- apps/web/tests/accountHistoryStorage.test.ts
- tools/tests/accounts.test.mjs
- docs/reports/TASK-0035-learning-history.md

## Commands actually executed

```text
git status --short --branch
git switch -c feat/learning-history-storage
node --version
npm --version
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
node --test tools/tests/accounts.test.mjs
npm run build
git diff --check
```

## Test matrix

| Check | Evidence | Status |
|---|---|---|
| TypeScript và lint | typecheck, lint | PASS |
| LocalStorage tách nhiều tài khoản, dữ liệu lỗi, lỗi ghi | accountHistoryStorage.test.ts | PASS |
| Đăng xuất, đăng nhập lại và tách tiến độ hai tài khoản | accounts.test.mjs, SQLite trong bộ nhớ | PASS |
| Test web | 4 files, 13 tests | PASS |
| Build | Vite build; cảnh báo kích thước chunk | PASS |
| Đăng nhập, học và đăng xuất trực tiếp trên trình duyệt | Chưa chạy | NOT YET TESTED |
| Lưu dữ liệu qua khởi động lại máy chủ | SQLite test dùng bộ nhớ | NOT YET TESTED |

## Evidence and generated artifacts

Các tệp test trong danh sách trên. Không có ảnh hay video nghiệm thu giao diện.

## Known issues and limitations

Bản LocalStorage nằm trên trình duyệt của thiết bị, không mã hóa và không dùng làm đồng bộ xuyên thiết bị; máy chủ vẫn là nguồn chính. Chức năng chưa hỗ trợ trả lời khi mất kết nối. Nội dung học và câu hỏi cần được kiểm chứng trước khi sử dụng. Build có cảnh báo chunk lớn hơn 500 kB.

## Git branch and commit information

Report viết trước commit; hash cuối được ghi trong phản hồi. Chưa merge hoặc push.

## Outstanding blockers

Cần học liệu đã duyệt để nghiệm thu luồng học thực tế đầy đủ.

## Owner manual acceptance checklist

- [ ] Đăng nhập tài khoản A, trả lời câu hỏi đã duyệt và xem lịch sử.
- [ ] Đăng xuất, đăng nhập tài khoản B và kiểm tra lịch sử độc lập.
- [ ] Đăng nhập lại tài khoản A, kiểm tra tiến độ trước đó.
- [ ] Kiểm tra trên thiết bị trình duyệt sử dụng thực tế.

## Next recommended tasks

Nghiệm thu thủ công, sau đó thống nhất và thực hiện bốn luật adaptive ở nhiệm vụ tiếp theo.
