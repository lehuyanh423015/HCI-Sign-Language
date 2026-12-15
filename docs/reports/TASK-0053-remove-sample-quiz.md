# TASK-0053 — Bỏ nhãn đầu trang và hai câu ôn minh họa

- Ngày 15/12/2026, Asia/Saigon
- Nhánh codex/task-0050-avatar-subtitles, base e0f423e
- Phạm vi trang xem ký hiệu, điều hướng và luồng ôn minh họa
- Trạng thái PASS cho kiểm tra kỹ thuật

## Tóm tắt

Bỏ dòng chờ xác minh cạnh tiêu đề. Trạng thái kiểm chứng kỹ thuật vẫn xem được trong mục Thông tin kỹ thuật. Bỏ hai câu hỏi chuyển động hình học và đường dẫn vào bộ mô phỏng. Link /demo cũ chuyển đến Ôn tập. Link kiểm tra có tham số demo dùng luồng hiện hành.

## Hiện trạng và môi trường

Workspace ở e0f423e, chỉ .agents/ ngoài Git. Origin lehuyanh423015/HCI-Sign-Language. Windows, Node 24.21.0, Vite 8.3.8 và Chrome. Không chỉnh tệp 3D hoặc dữ liệu ký hiệu.

## Thay đổi

- SignAnimationPreviewPage.tsx bỏ nhãn đầu trang.
- App.tsx, AppRoutes.tsx và LessonPage.tsx dọn điều hướng demo.
- QuizPage.tsx, ReviewPage.tsx, catalog.ts và learning.css bỏ giao diện, hai câu mô phỏng và CSS tương ứng.
- App.test.tsx cập nhật kỳ vọng theo màn hình hiện hành.

## Lệnh đã chạy

```text
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run dev --workspace @hci-sign/web -- --host 127.0.0.1 --port 4174 --strictPort
node assets/previews/TASK-0053-remove-demo/check.mjs
git diff --check
git diff --exit-code -- assets blender data
```

## Kiểm tra và bằng chứng

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Chrome | /demo chuyển đến Ôn tập, truy vấn demo cũ mở câu hỏi nhận biết hiện hành, khung 3D tải được và trạng thái nằm trong mục kỹ thuật | PASS |
| Bộ kiểm thử, lint, build | Chạy lại sau khi cập nhật kỳ vọng nhãn Linh | PASS |
| Phạm vi binary và dữ liệu | Diff sạch trong assets, blender và data | PASS |

## Giới hạn và Git

Chrome dùng tài khoản thử trong SQLite riêng trên cổng 4174. Lần chạy test đầu có một kỳ vọng cũ về nhãn Linh và đã được cập nhật. Kịch bản QA demo cũ thuộc bằng chứng lịch sử. Không có blocker. Báo cáo lập trước commit.

## Nghiệm thu thủ công

- [ ] Mở trang xem ký hiệu và kiểm tra tiêu đề.
- [ ] Mở Ôn tập và vào luồng câu hỏi nhận biết hiện hành.

## Bước kế tiếp

Không tự động bắt đầu task kế tiếp.
