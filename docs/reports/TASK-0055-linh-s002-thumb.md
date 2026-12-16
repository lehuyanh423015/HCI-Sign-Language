# TASK-0055 — Chỉnh ngón cái Linh S002 trên web

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0055-linh-s002-thumb`, base `adfa7b1` (PR #15)
- Trạng thái PASS cho kiểm tra kỹ thuật và tải mô hình. Chờ người dùng nhận xét tư thế.

Người dùng nhận xét hướng nắm tay ở PR #15 đã ổn nhưng ngón cái Linh xoay ngược. Bản xem thử dùng GLB Linh từ PR #15 và thay riêng mười kênh ngón cái của clip `S002_MAIN` bằng dữ liệu từ bản Linh đã được người dùng nhận xét nắm và xòe ổn (`eb87ad4`). Cách ghép hoạt ảnh trong trình xem áp dụng ở trang mô hình và các câu hỏi dùng cùng clip.

Ban đầu checkout cục bộ ở `f0c5d78` để xem lại trước merge. GitHub main ở `adfa7b1`. Báo cáo riêng `docs/reports/TASK-0016-thao-sign-metadata.md` ở ngoài Git. Môi trường Windows, Node 24.24.0, Python 3.14 và Vite 8.3.8.

- `linhS002Thumb.json` chứa 60 mẫu của sáu kênh xoay và bốn kênh vị trí đốt ngón cái từ `assets/exports/signs/hand-preview/S002/linh.glb` tại `eb87ad4`.
- `correctLinhS002Thumb.ts` ghép các kênh vào đúng file và clip khi thời lượng và tên xương khớp.
- `TechnicalViewer.tsx` gọi phần chỉnh trước khi phát. Bản chỉnh nằm trên web. Các tệp GLB và Blender gốc tiếp tục là bản PR #15.

| Kiểm tra | Kết quả |
|---|---|
| Python đối chiếu biến đổi nghỉ, tên kênh, chuẩn quaternion và thời lượng | PASS. 10 kênh, 60 mẫu, 2 giây. |
| `npm.cmd test` | PASS. 30 kiểm thử Node và 27 kiểm thử web. |
| `npm.cmd run build` | PASS. Vite thông báo kích thước gói lớn. |
| Trình xem web cổng 5176 | PASS. Linh tải clip S002 và đã xem cận cảnh ở 0,8 giây. |
| Người dùng nhận xét chuyển động và kiểm chứng ngôn ngữ | NOT YET TESTED. |

GLB gốc của PR #15 có SHA-256 `B8C8F3F4F1ADD638804E1E4671542488C4C76CA71A11066993AB73AE7A2BDE97`. Bản ghép trên web cần khớp tên kênh của GLB, nên phát lại clip nguồn nếu không tương thích. Không có blocker cho bản xem thử. Commit được ghi khi bàn giao.

- [ ] Xem hai ngón cái và hướng nắm của Linh trong trọn chuyển động S002.
