# TASK-0025 — Thiết kế lại nền tảng SignQuest

- Ngày 29/11/2026 theo Asia/Saigon.
- Nhánh `nhatdoankhanh/task-0025-signquest`, base `5f5901c`.
- Phạm vi là hai giai đoạn đầu theo khung đính kèm. Trạng thái PASS cho giao diện cục bộ.

## Tóm tắt

SignQuest dùng Anime Learning làm mặc định. Linh dẫn vào bước tiếp theo dựa trên lịch ôn, bài đã lưu hoặc trạng thái danh mục. Điều hướng chính gồm Trang chủ, Bài học, Luyện tập, Ôn tập và Tiến độ. Cài đặt xuất hiện trên thanh trên cùng. Nút Cổ điển mở lại giao diện cũ.

## Trạng thái ban đầu và môi trường

Bắt đầu ở nhánh Anime sau TASK-0024. Thư mục `.agents/` chưa được Git theo dõi. Remote GitHub là `lehuyanh423015/HCI-Sign-Language`. Dùng Node 24.21.0, React, Vite, Three.js, Three-VRM và Chrome headless. Design System dùng UI UX Pro Max, Motion Ref và Be Vietnam Pro.

## Thay đổi và tệp

- `docs/signquest-mvp.md`, `design-system/`, `README.md`, `AGENTS.md` lưu phạm vi, tiêu chí nghiệm thu và quy chuẩn.
- `App.tsx`, `AppRoutes.tsx`, `AnimePage.tsx`, `anime.css` cập nhật nhận diện, bố cục, tuyến điều hướng và trang chủ.
- `LearnerPages.tsx` thêm màn hình Luyện tập, Tiến độ, Hồ sơ, Cài đặt, Hướng dẫn. Tích hợp dữ liệu người học và danh mục hiện tại. `LessonPage.tsx` thêm liên kết bài trước/sau.
- `Preferences.tsx`, `main.tsx` và `TechnicalViewer.tsx` lưu và áp dụng chữ lớn, giảm hiệu ứng và tốc độ mặc định. Build dùng Be Vietnam Pro cục bộ.

## Lệnh đã chạy

```powershell
npm install @fontsource/be-vietnam-pro --workspace @hci-sign/web
npm run typecheck
npm run lint
npm test
npm run build
node assets/previews/TASK-0025-signquest/check.mjs
node tools/test-technical-viewer.mjs --vroid --url http://127.0.0.1:4173/technical-sign-preview --report assets/previews/TASK-0025-signquest/viewer.json --screenshot assets/previews/TASK-0025-signquest/viewer.png
git diff --cached --check
```

## Ma trận kiểm tra và bằng chứng

| Kiểm tra | Kết quả | Trạng thái |
|---|---|---|
| TypeScript, lint, build và test | 18 test đạt. Vite hoàn tất | PASS |
| Chrome | Mặc định vào Anime, 1280px và 320px, cài đặt giữ sau tải lại, viewer Linh bắt đầu ở 0,5× và chờ nhấn phát khi giảm hiệu ứng, tải được Luyện tập, Tiến độ, thư viện | PASS |
| Viewer kỹ thuật | 14/14 gồm phát, tua, tốc độ, camera, đổi nhân vật và bài luyện | PASS |
| Tài nguyên GLB | SHA-256 Linh `f1b2766b3ad09dc3ad59ae7bfe49090257f4c68d04df4934a7196056b0070341`, Snow `0298f023675d1fe45056d82d761cf513be7acd54de55e77ac61365497aac8fdd` khớp bản trước | PASS |
| HCI với người dùng và nội dung ngôn ngữ | Chờ thử nghiệm và duyệt | NOT YET TESTED |

Ảnh Chrome và báo cáo viewer nằm ở `assets/previews/TASK-0025-signquest/`.

## Giới hạn, Git và blocker

Màn hình Hồ sơ dùng phiên khách và tài khoản hiện có. Tạo hồ sơ cục bộ tùy chỉnh, phân loại chủ đề, dạng quiz thứ hai và lịch sử từng lượt thuộc giai đoạn sau. Trang tiến độ dùng dữ liệu thực hiện có và ghi trạng thái rỗng khi thiếu học liệu. Cần nội dung đã duyệt để nghiệm thu luồng học chính thức. S001 vẫn thuộc bản mẫu kỹ thuật. Vite cảnh báo kích thước chunk ứng dụng. Hash commit ghi trong phản hồi cuối.

## Nghiệm thu thủ công

- [ ] Mở trang chủ, thử đường dẫn Học, Luyện tập, Ôn tập và Tiến độ.
- [ ] Bật chữ lớn, giảm hiệu ứng và 0,5×. Tải lại rồi dùng viewer Linh.
