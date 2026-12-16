# TASK-0059 — Mở sáu bài thực hành 3D và ghi nhận XP

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0059-practice-lessons`, base `c59e750`
- Phạm vi gồm thư viện, các bài 3D, tiếp tục bài học, điểm hoàn thành và trạng thái kiểm chứng.
- Trạng thái PASS cho dữ liệu, cấu trúc hoạt ảnh, kiểm thử tự động và kiểm thử luồng bài học bằng tài khoản thử.

## Tóm tắt

Thư viện trước đây chỉ hiện học liệu có đủ hồ sơ kiểm chứng và GLB ở đường dẫn xuất bản. Sáu hoạt ảnh đã dùng trong phần nhận biết giờ có thể mở trực tiếp và hoàn thành dưới dạng bài thực hành. Người học chọn Linh hoặc Khang, xem trọn một lượt rồi xác nhận hoàn thành để nhận 50 XP một lần cho mỗi bài. Trang bài học ghi rõ trạng thái kiểm chứng chuyên môn.

## Trạng thái ban đầu và môi trường

- Checkout `codex/task-0058-review-xp` ở `c59e750`. Remote `origin` là `lehuyanh423015/HCI-Sign-Language`.
- `docs/reports/TASK-0016-thao-sign-metadata.md` là tệp riêng ngoài Git của người dùng.
- Windows, Node 24.24.0, npm 10.9.8, Vite 8.3.8. Bản phát triển mở ở cổng 5176.

## Thay đổi và tệp

- `data/signs.json` ghi tên, nghĩa và liên kết tham khảo người dùng đã chọn cho S001–S006. `apps/web/public/data/signs.json` là bản đồng bộ sinh từ dữ liệu này. Hồ sơ kiểm chứng và người kiểm chứng được giữ theo dữ liệu thực tế.
- `apps/server/api.mjs` đưa các bài thực hành có mô hình vào danh mục người học và cho phép lưu bài đang xem. Bài chính thức tiếp tục ưu tiên mô hình đã xuất bản. Các mục bị từ chối và các mục thiếu tệp không xuất hiện trong thư viện.
- `apps/web/src/features/technical/signAnimationModels.ts` dùng chung đường dẫn mô hình giữa thư viện, phần nhận biết và trình xem. Các tệp GLB và Blender gốc được giữ nguyên.
- `LearningState.tsx`, `AppRoutes.tsx`, `LessonPage.tsx`, `catalog.ts`, `AnimePage.tsx` và `LearnerPages.tsx` nối danh mục với thư viện, tiến độ và bộ tính XP hiện có trong hai giao diện.
- `tools/tests/accounts.test.mjs` kiểm tra danh mục bài thực hành, lưu bài đang xem, ưu tiên mô hình đã duyệt và ẩn bài bị từ chối. `README.md` bổ sung lệnh đồng bộ mô hình trong hướng dẫn chạy web.

## Lệnh và bằng chứng

```text
git switch -c codex/task-0059-practice-lessons
npm.cmd run validate:data
npm.cmd run sync:data
npm.cmd run sync:data:check
npm.cmd run sync:technical-assets:check
$env:TZ='Asia/Ho_Chi_Minh'; npm.cmd test
npm.cmd run lint
npm.cmd run build
git diff --check
```

Dùng `inspectGlb` cho 12 cặp mô hình và clip. Kiểm tra đồng bộ xác nhận SHA-256 của các bản chạy web khớp tệp nguồn. Ví dụ S002 Linh `b8c8f3f4f1add638804e1e4671542488c4c76ca71a11066993ab73ae7a2bde97` và mô hình Khang chứa clip S004 `9ccbe01b546386a6e61519f07b04630c07657c475ae564ca1996fae73a2c5475`.

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Schema, đồng bộ dữ liệu và tài sản | Danh mục có 6 bài. 12 cặp mô hình và clip có mesh và skin hợp lệ. | PASS |
| API và frontend | 30 kiểm thử Node và 30 kiểm thử Vitest | PASS |
| Lint và build | Mã thoát 0. Vite cảnh báo kích thước gói. | PASS |
| Trình duyệt và 50 XP mỗi bài | Đăng nhập để mở 6 bài. Phát trọn S002 Linh và S004 Khang. Mỗi bài cộng 50 XP, tải lại vẫn thấy tổng 100 XP và hai bài có trạng thái Đã hoàn thành. Chạy trên Edge với SQLite trong bộ nhớ. | PASS |
| Kiểm chứng chuyên môn từng chuyển động | Chưa có hồ sơ người kiểm chứng được xác nhận. | NOT YET TESTED |

## Giới hạn và blocker

Bài thực hành dùng bản dựng hiện tại của nhóm. Liên kết tham khảo là nguồn nhóm đã chọn. Trạng thái `approved` vẫn dành cho hồ sơ có kiểm chứng chuyên môn. Điểm XP được lưu trên trình duyệt theo cơ chế đang dùng. Không có blocker xây dựng bài thực hành.

## Thông tin Git

Thay đổi cục bộ dựa trên `c59e750`. Báo cáo được ghi trước commit, mã commit thực tế được ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Đăng nhập, mở Thư viện bài học, xác nhận sáu bài và thử đổi nhân vật.
- [ ] Xem hết một hoạt ảnh, bấm Hoàn thành bài học, rồi đối chiếu mức tăng 50 XP ở Tiến độ.
- [ ] Mở lại cùng bài và xác nhận trạng thái Đã hoàn thành.

## Bước tiếp theo

Nhóm dùng hồ sơ kiểm chứng của từng ký hiệu khi chuyển bài thực hành sang học liệu xác minh.
