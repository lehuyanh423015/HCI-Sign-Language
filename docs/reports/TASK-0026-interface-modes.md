# TASK-0026 — Học tập và Phiêu lưu cùng Linh

Ngày 29/11/2026 theo Asia/Saigon. Nhánh `nhatdoankhanh/task-0026-interface-modes`, base `0ea0240`. Trạng thái PASS. Khi bắt đầu chỉ có `.agents/` ngoài Git.

## Phạm vi và thay đổi

- Đặt tên **Học tập** cho giao diện cơ bản và **Phiêu lưu cùng Linh** cho giao diện Anime. Hai chế độ có đường dẫn `/hoc-tap` và `/phieu-luu`. Bộ chọn trong `App.tsx` hiển thị hai tên, lưu lựa chọn và dùng `aria-current`. `AppRoutes.tsx` chuyển hướng từ đường dẫn Anime cũ.
- `anime.css` thêm hiệu ứng xuất hiện của Linh, hai tia sao lần lượt hiện và chuyển động nhẹ khi chọn chế độ. Hiệu ứng trang dừng nếu người học bật giảm hiệu ứng hoặc hệ điều hành yêu cầu giảm chuyển động.
- `AnimePage.tsx` đưa các đoạn nâng, vẫy và hạ tay vào màn Luyện cùng Linh. Tận dụng định nghĩa đoạn nâng, vẫy từ viewer kỹ thuật. Ba đoạn phát xuôi rồi ngược từ clip S001. Chỉ lượt chào đầy đủ mở hoàn thành nhiệm vụ. Dữ liệu và GLB nguồn được giữ trong các commit trước.
- Cập nhật `README.md` và `design-system/`. Dùng UI UX Pro Max và Motion Ref với font và mô hình hiện có.

## Lệnh và môi trường

Node 24.21.0, Vite, React, Three.js và Chrome headless. Viewer đọc GLB có sẵn. Baseline 3D là Blender 5.2.4 LTS và MPFB 2.0.18.

```powershell
npm run lint
npm run build
npm test
node assets/previews/TASK-0026-modes/check.mjs
git diff --cached --check
```

## Ma trận kiểm tra

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Lint, build và test | Build TypeScript/Vite và 18 bài test thành công | PASS |
| Hai chế độ và URL cũ | Chrome đổi hai chiều, trạng thái phân biệt rõ, `/anime` chuyển đến Phiêu lưu | PASS |
| Motion và màn hình hẹp | Hiệu ứng được áp dụng, tắt trong chế độ giảm chuyển động. Không tràn ngang ở 320px | PASS |
| Viewer Linh | Khởi chạy được cả ba đoạn luyện | PASS |
| Kiểm chứng ngôn ngữ S001 | Đang chờ đánh giá | NOT YET TESTED |

Ảnh `assets/previews/TASK-0026-modes/mobile.png` ghi bố cục Chrome. Không có blocker cho bản cục bộ. Hash commit trong phản hồi cuối.

## Nghiệm thu thủ công

- [ ] Đổi từ Học tập sang Phiêu lưu cùng Linh trên điện thoại.
- [ ] Thử xem nâng, vẫy và hạ tay ở 0,5×.
