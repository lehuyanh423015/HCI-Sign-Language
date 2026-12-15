# TASK-0051 — Bỏ bộ chọn hoạt ảnh ở trang bản mẫu

- Ngày 15/12/2026, Asia/Saigon
- Nhánh codex/task-0050-avatar-subtitles, base be35738
- Phạm vi bộ chọn trong trang bản mẫu ký hiệu
- Trạng thái PASS cho kiểm tra mã và máy chủ local

## Tóm tắt

Bỏ ô chọn Hoạt ảnh và các chế độ luyện riêng khỏi trang bản mẫu. Trình xem tải toàn bộ clip tương ứng với bản dựng và nhân vật đang chọn. Khu Phiêu lưu cùng Linh tiếp tục dùng cấu hình luyện riêng.

## Hiện trạng và môi trường

Workspace ở be35738 trước khi chỉnh, chỉ có .agents/ ngoài Git. Origin lehuyanh423015/HCI-Sign-Language. Node 24.21.0 và Vite 8.3.8. Phạm vi giao diện, không sửa dữ liệu 3D.

## Tệp thay đổi

apps/web/src/features/technical/SignAnimationPreviewPage.tsx.

## Lệnh đã chạy

```text
npm.cmd run typecheck
npm.cmd run lint
git diff --check
git diff --exit-code -- assets blender data
node --input-type=module -e "<kiểm tra module TSX đang được Vite phục vụ>"
```

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| TypeScript và ESLint | Thoát mã 0 | PASS |
| Module trên Vite | Có bộ chọn bản dựng và nhân vật, không dùng cấu hình chọn hoạt ảnh | PASS |
| Tệp nguồn | Không có diff trong assets, blender và data | PASS |
| Hiển thị và phát clip trên trình duyệt | Chưa chạy | NOT YET TESTED |

## Git, giới hạn và blocker

Báo cáo lập trước commit. Không có blocker cho thay đổi giao diện.

## Nghiệm thu thủ công

- [ ] Mở bản mẫu và xác nhận ô Hoạt ảnh đã biến mất.
- [ ] Chọn bản dựng và nhân vật, sau đó phát ký hiệu.

## Bước kế tiếp

Không tự động bắt đầu task kế tiếp.
