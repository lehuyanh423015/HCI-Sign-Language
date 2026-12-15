# TASK-0050 — Chỉnh dòng mô tả trên thẻ nhân vật

- Ngày 15/12/2026, Asia/Saigon
- Nhánh codex/task-0050-avatar-subtitles, base da228bd
- Phạm vi thẻ chọn Khang và Linh trong trang bản mẫu kỹ thuật
- Trạng thái PASS cho kiểm tra mã và máy chủ local

## Tóm tắt

Thẻ Khang hiển thị “Phong cách hoạt hình”. Thẻ Linh hiển thị “Phong cách anime”. Tên mô hình kỹ thuật nằm trong phần thông tin bản dựng và kiểm chứng.

## Hiện trạng và môi trường

Bắt đầu từ main khớp origin/main tại da228bd. Chỉ có .agents/ ngoài Git. Origin lehuyanh423015/HCI-Sign-Language. Node 24.21.0, Vite 8.3.8. Phạm vi là nội dung giao diện.

## Tệp chỉnh sửa

apps/web/src/features/technical/SignAnimationPreviewPage.tsx thêm thuộc tính subtitle cho hai nhân vật. Không chỉnh sửa tệp 3D hay dữ liệu ký hiệu.

## Lệnh đã chạy

```text
git switch -c codex/task-0050-avatar-subtitles
npm.cmd run typecheck
npm.cmd run lint
git diff --check
git diff --exit-code -- assets blender data
node --input-type=module -e "<kiểm tra HTTP và hai chuỗi nhãn trong module TSX>"
```

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| TypeScript và ESLint | Cả hai lệnh thoát mã 0 | PASS |
| Máy chủ local | Module TSX trả thành công và chứa cả hai nhãn | PASS |
| Phạm vi | Diff không có assets, blender hoặc data | PASS |
| Nghiệm thu hiển thị trên trình duyệt | Chưa chạy bằng trình duyệt | NOT YET TESTED |

## Giới hạn, Git và blocker

Không có blocker cho thay đổi nhãn. Báo cáo lập trước commit, mã commit được ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Mở /technical-sign-preview và đọc dòng nhỏ dưới mỗi tên.
- [ ] Mở phần thông tin bản dựng để xem tên mô hình kỹ thuật.

## Bước kế tiếp

Không tự động bắt đầu task kế tiếp.
