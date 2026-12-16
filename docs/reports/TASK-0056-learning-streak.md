# TASK-0056 — Tính chuỗi ngày học từ lịch sử trả lời

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0056-learning-streak`, base `0fd99f4`
- Phạm vi là chuỗi ngày trên trang chủ SignQuest và trang Tiến độ.
- Trạng thái PASS cho các kiểm tra kỹ thuật và kiểm thử trình duyệt bằng tài khoản thử.

## Tóm tắt

Trang chủ từng tính chuỗi từ các lượt hoàn thành trên thiết bị. Sau khi người dùng chốt quy tắc, chuỗi lấy ngày từ các câu nhận biết hoặc ôn tập đã lưu trong SQLite. Một câu, đúng hoặc sai, đủ để ghi nhận ngày đó. Nhiều lượt trong cùng ngày chỉ tính một ngày. Chuỗi được giữ đến hết hôm nay nếu người học đã trả lời hôm qua, và về 0 sau khi bỏ trọn một ngày. XP dùng các lượt hoàn thành bài học và luyện tập trên thiết bị theo công thức hiện có.

## Trạng thái ban đầu và môi trường

- Checkout `fix/linh-s002-thumb` ở `0fd99f4`, remote `origin` là `lehuyanh423015/HCI-Sign-Language`.
- Lượt tinh chỉnh quy tắc tiếp tục trên cùng nhánh, từ `a715b5b`.
- Báo cáo ngoài Git `docs/reports/TASK-0016-thao-sign-metadata.md` được giữ lại.
- Windows, Node 24.24.0, npm 10.9.8 có sẵn, Vite 8.3.8. Dev server đang mở ở cổng 5176.

## Thay đổi và tệp liên quan

- `apps/server/api.mjs` thêm `answerTimestamps` vào `GET /api/progress` từ các lượt trả lời của tài khoản. Dùng các bản ghi `answers` hiện có để giữ ngày cũ dù người học luyện lại cùng ký hiệu. Không cần migration SQLite.
- `apps/web/src/app/LearningState.tsx` nạp mốc trả lời theo tài khoản và cập nhật ngay sau phản hồi thành công từ máy chủ.
- `apps/web/src/features/anime/progress.ts` tính chuỗi theo ngày địa phương từ mốc trả lời và tính XP riêng từ lượt hoàn thành. `apps/web/src/features/anime/AnimePage.tsx` và `apps/web/src/features/learner/LearnerPages.tsx` dùng chung phép tính chuỗi.
- `apps/web/tests/anime-progress.test.ts`, `tools/tests/accounts.test.mjs` và `tools/tests/recognition-progress.test.mjs` kiểm tra ngày trùng, ranh giới ngày, trả lời lặp lại và dữ liệu riêng theo tài khoản.

## Lệnh đã chạy và bằng chứng

```text
git status --short --branch
git switch -c codex/task-0056-learning-streak
git diff --check
$env:TZ='Asia/Ho_Chi_Minh'; npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Chạy thử bản build bằng `node --input-type=module`, Vite preview, Playwright và Edge với cơ sở dữ liệu `:memory:`. Vite dev server cổng 5176 ghi log khởi động lại sau khi cập nhật API, và yêu cầu `GET /phieu-luu` trả HTTP 200.

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| API, adaptive và phân tách tài khoản | 30 kiểm thử Node | PASS |
| Tính chuỗi theo ngày địa phương, gộp ngày trùng, đứt chuỗi và tính XP | 29 kiểm thử web | PASS |
| Trang chủ, Tiến độ, tải lại và đăng nhập lại | Hai tài khoản thử trên Edge. Tài khoản A hiện 1 ngày sau khi gửi câu trả lời. Tài khoản B chưa có hoạt động hiện 0 ngày. | PASS |
| Tách XP khỏi chuỗi ngày | Trên Edge, câu nhận biết sai tạo chuỗi 1 ngày, câu ôn đúng vào hôm sau nâng lên 2. Bản ghi luyện tập vào ngày bị bỏ vẫn tăng XP. Chuỗi về 0 vào ngày kế tiếp và bắt đầu lại từ 1 khi trả lời thêm. | PASS |
| Lint và build | Hai lệnh thoát với mã 0. Vite có cảnh báo kích thước gói. | PASS |
| Xác nhận giá trị trên tài khoản người dùng | Chờ chủ tài khoản tải lại trang. | NOT YET TESTED |

## Giới hạn và blocker

Chuỗi cần ít nhất một câu trả lời được lưu trên máy chủ trong ngày. Mốc ngày theo múi giờ trình duyệt. Kiểm thử trình duyệt dùng tài khoản thử và cơ sở dữ liệu trong bộ nhớ. Không có blocker kỹ thuật.

## Thông tin Git

Báo cáo được ghi trước commit. Commit thực tế được ghi khi bàn giao. Thay đổi ở nhánh cục bộ dựa trên bản đang xem S002.

## Nghiệm thu thủ công

- [ ] Đăng nhập bằng tài khoản đã dùng để luyện và tải lại `/phieu-luu`.
- [ ] Mở trang Tiến độ và đối chiếu số ngày với trang chủ.
- [ ] Gửi thêm một câu trong cùng ngày và xác nhận số ngày không tăng lần thứ hai.

## Bước tiếp theo

Chủ tài khoản đối chiếu giá trị trên bản web cục bộ.
