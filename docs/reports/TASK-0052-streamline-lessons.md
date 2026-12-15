# TASK-0052 — Tinh gọn giao diện bài học

- Ngày 15/12/2026, Asia/Saigon
- Nhánh codex/task-0050-avatar-subtitles, base 4c636fa
- Phạm vi thư viện và trang bản mẫu 3D
- Trạng thái PASS về giao diện và tải clip

## Tóm tắt

Rút gọn phần đầu trang, đặt Ký hiệu cùng Nhân vật trên một hàng khi đủ rộng và xếp dọc trên màn hình nhỏ. Tên ký hiệu xuất hiện trong danh sách, mã và nguồn nằm trong mục Thông tin kỹ thuật dưới trình xem. Thư viện hiện một lời nhắc ngắn khi chưa có bài được duyệt.

## Hiện trạng và môi trường

Workspace ở 4c636fa, chỉ có .agents/ ngoài Git. Origin lehuyanh423015/HCI-Sign-Language. Node 24.21.0, Vite 8.3.8 và Chrome headless. Thay đổi UI không chỉnh tài sản 3D, Blender hoặc dữ liệu ký hiệu.

## Tệp thay đổi

- LessonPage.tsx rút gọn trạng thái thư viện trống.
- SignAnimationPreviewPage.tsx rút gọn đầu trang và chuyển thông tin chi tiết vào trình xem.
- TechnicalViewer.tsx nhận thông tin chi tiết tùy chọn trong mục có sẵn.
- global.css chỉnh lưới bộ chọn.

## Lệnh đã chạy

```text
npm.cmd run typecheck
npm.cmd run lint
git diff --check
git diff --exit-code -- assets blender data
npm.cmd run dev --workspace @hci-sign/web -- --host 127.0.0.1 --port 4174 --strictPort
node assets/previews/TASK-0052-streamline-lessons/check.mjs
```

## Kiểm tra

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| TypeScript, ESLint và diff | Lệnh thoát mã 0 | PASS |
| Bố cục Chrome | 1280 px và 390 px, có một mục kỹ thuật và không tràn ngang | PASS |
| Luồng xem ký hiệu | Từ thư viện, chọn Cảm ơn trên Linh, trình xem sẵn sàng và mở được thông tin mô hình | PASS |
| Duyệt ngôn ngữ | Ngoài phạm vi | NOT YET TESTED |

## Bằng chứng, giới hạn và Git

Kịch bản trong assets/previews/TASK-0052-streamline-lessons. Lần kiểm tra đầu gặp màn hình đăng nhập. Chạy lại thành công với tài khoản thử trong SQLite riêng trên cổng 4174. Bản local thường dùng cổng 4173. Báo cáo lập trước commit, mã commit ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Mở Bài học, chọn Xem bản mẫu 3D và chuyển ký hiệu hoặc nhân vật.
- [ ] Mở mục Thông tin kỹ thuật để kiểm tra mã và nguồn.

## Bước kế tiếp

Không tự động bắt đầu task kế tiếp.
