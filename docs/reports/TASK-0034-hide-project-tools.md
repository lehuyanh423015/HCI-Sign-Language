# TASK-0034 — Bỏ menu Công cụ dự án

- Ngày 08/12/2026, Asia/Saigon
- Nhánh nhatdoankhanh/task-0023-home-linh, base d1c8f63
- Phạm vi điều hướng desktop và mobile, sau đó tích hợp bản Nhật vào main theo yêu cầu
- Trạng thái PASS cho kiểm tra giao diện

## Tóm tắt

Bỏ nhóm Công cụ dự án trên sidebar và dưới nội dung di động. Đường dẫn Xem bản mẫu 3D trong Bài học dẫn vào bộ chọn ký hiệu. Các trang truy cập trực tiếp vẫn có tên ở thanh đầu trang.

## Hiện trạng và môi trường

Origin lehuyanh423015/HCI-Sign-Language. Nhánh Nhật ở d1c8f63 trước khi sửa, có .agents/ ngoài Git do người dùng quản lý. Windows, Node 24.21.0, Vite 8.3.8 và Chrome headless.

## Thay đổi

App.tsx bỏ hai nhóm liên kết và giữ tên tuyến cho thanh đầu trang. learning.css và anime.css bỏ các quy tắc dành riêng cho menu. Thay đổi UI không chỉnh tệp nguồn 3D hoặc dữ liệu.

## Lệnh thực sự chạy

```text
git status --short --branch
npm.cmd run typecheck
npm.cmd run lint
node assets/previews/TASK-0034-hide-tools/check.mjs
git diff --check
git diff --exit-code -- assets blender data
git fetch origin main
```

## Kiểm tra

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Điều hướng Chrome | Mục đã biến mất ở 1280px và 390px | PASS |
| Đường dẫn từ Bài học | Chrome mở bản mẫu và tải S001_MAIN | PASS |
| TypeScript và ESLint | Cả hai lệnh thoát mã 0 | PASS |
| Phạm vi UI | Diff sạch trong assets, blender và data | PASS |

## Bằng chứng và giới hạn

Script Chrome nằm trong assets/previews/TASK-0034-hide-tools và được Git bỏ qua. Lần kiểm tra xác nhận điều hướng và clip mặc định. Đánh giá ngôn ngữ nằm ngoài phạm vi. Không có blocker cho phần UI.

## Git

Báo cáo lập trước commit của nhánh Nhật. Tình trạng tích hợp và mã commit thực tế ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Kiểm tra sidebar desktop và phần dưới nội dung trên điện thoại.
- [ ] Mở Bài học và chọn Xem bản mẫu 3D.

## Bước kế tiếp

Không tự động bắt đầu task kế tiếp.

## Kiểm tra bản tích hợp main

Tạo nhánh codex/task-0034-publish-main từ origin/main 6383361 và dùng git merge --no-ff --no-commit nhatdoankhanh/task-0023-home-linh. Git hợp nhất tự động. npm.cmd test và npm.cmd run build đều PASS với 18 test và bản build hoàn tất. Lần chạy test đầu bị sandbox chặn với spawn EPERM và đã chạy lại thành công ngoài sandbox. Vite báo một chunk lớn hơn 500 kB.
