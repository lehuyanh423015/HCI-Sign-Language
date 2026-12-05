# TASK-0024 — Giao diện Anime và luyện cùng Linh

Ngày 29/11/2026 theo Asia/Saigon. Nhánh `nhatdoankhanh/task-0024-anime`, base `59c07cf`. Trạng thái PASS cho bản xem trước cục bộ.

## Phạm vi, môi trường và trạng thái ban đầu

Giao diện Anime có lối vào riêng và dùng chung tài khoản, bài học, quiz, ôn tập. Tiếp tục từ quy chuẩn và thay đổi dependency đã có trên nhánh khi lượt trước dừng. Thư mục người dùng `.agents/` nằm ngoài Git. Dùng UI UX Pro Max và Motion Ref, Node 24, React, Three.js, `@pixiv/three-vrm` 3.6.0, Vite và Chrome headless.

## Thay đổi

- `design-system/` lưu phân tích, token, quy chuẩn thành phần và chuyển động.
- `App.tsx`, `AppRoutes.tsx` và `anime.css` thêm bộ đổi giao diện, trang Anime, lời thoại, hiệu ứng trang và bố cục thích ứng.
- `features/anime/` thêm nhiệm vụ, tiến độ, chuỗi ngày, huy hiệu, XP, cấp độ và phần thưởng. Sổ XP theo hồ sơ lưu trên thiết bị. 50 XP cho bài mới hoàn thành, 20 XP cho luyện kỹ thuật lần đầu mỗi ngày và lên cấp sau mỗi 100 XP.
- `TechnicalViewer.tsx` nạp plugin VRM theo yêu cầu, cho Linh nghỉ, chớp mắt và biểu cảm nhẹ theo lựa chọn. Chế độ nghỉ dừng trước khi phát hoặc tua. Lượt đầu có tính hoàn thành phát một lần, không lặp.
- `LessonPage.tsx` mở hành động hoàn thành sau một lượt phát trong giao diện Anime. Các bộ lọc danh mục và nội dung kỹ thuật S001 dùng trạng thái cũ. `anime-progress.test.ts` kiểm tra XP, cấp và lịch ngày địa phương.

## Lệnh đã chạy

```powershell
npm install @pixiv/three-vrm --workspace @hci-sign/web
npm run sync:technical-assets:check
npm run typecheck
npm run lint
npm test
npm run build
npm run dev --workspace @hci-sign/web -- --host 127.0.0.1 --port 4173 --strictPort
node assets/previews/TASK-0024-anime/check.mjs
git diff --cached --check
```

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Build, TypeScript, lint và đồng bộ mô hình | Lệnh hoàn tất. Vite sinh chunk VRM riêng | PASS |
| Bộ test | 8 test công cụ và 10 test web | PASS |
| Chrome | Đổi giao diện, bố cục 1280/375px, giảm chuyển động, Linh VRM, chuyển nghỉ và phát, nhận 20 XP, lưu sau tải lại, về Cổ điển | PASS |
| Hoàn thành bài đã duyệt trong Chrome | Danh mục cục bộ chưa có bài đã duyệt. Luồng luyện kỹ thuật đã được kiểm tra | NOT YET TESTED |
| Đánh giá ngôn ngữ S001 | Chờ xác minh | NOT YET TESTED |

Ảnh desktop, mobile và trình xem lưu tại `assets/previews/TASK-0024-anime/`. GLB Linh dùng lại có SHA-256 `f1b2766b3ad09dc3ad59ae7bfe49090257f4c68d04df4934a7196056b0070341`. Vite còn cảnh báo kích thước chunk ứng dụng. XP hiện theo thiết bị, nên hồ sơ đăng nhập ở thiết bị khác có sổ riêng. Không có blocker cho bản xem trước. Hash commit ghi trong phản hồi cuối.

## Nghiệm thu thủ công

- [ ] Mở `/anime`, chọn Luyện cùng Linh và hoàn thành một lượt.
- [ ] Quay lại trang Anime và kiểm tra XP cùng nhiệm vụ hôm nay.
- [ ] Bật giảm chuyển động và kiểm tra khung ký hiệu khi phát hoặc tạm dừng.
