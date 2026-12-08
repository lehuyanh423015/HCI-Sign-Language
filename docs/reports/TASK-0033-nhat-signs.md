# TASK-0033 — Thêm Cảm ơn và Xin lỗi trên nhánh Nhật

- Ngày 08/12/2026, Asia/Saigon
- Nhánh nhatdoankhanh/task-0023-home-linh, base b51ce63
- Phạm vi bản local của Linh và Khang
- Trạng thái PASS về chạy thử kỹ thuật

## Tóm tắt

Cập nhật nhánh Nhật từ origin. Thêm S002 và S003 vào bộ chọn Bản dựng. Mỗi mẫu dùng chuyển động xương tay và ngón tay được chuyển từ GLB kỹ thuật của main sang rig của Linh hoặc Khang.

## Hiện trạng ban đầu

Workspace ở codex/task-0032-local-sign-previews, commit 1055faf. Nhánh Nhật trên origin ở b51ce63 và đã có S001, S004, S005, S006. Thư mục .agents/ ngoài Git do người dùng quản lý.

## Môi trường

Windows, Node 24.21.0, Vite 8.3.8, Three.js và Chrome. Baseline tài sản Blender 5.2.4 LTS và MPFB 2.0.18. Dùng GLB đã bake.

## Tệp và thay đổi

- SignAnimationPreviewPage.tsx thêm hai lựa chọn.
- tools/retarget-sign-drafts.mjs đọc hai clip staging và lọc kênh morph của lưới mặt nguồn.
- Bổ sung hai GLB kỹ thuật nguồn từ main 6383361 vào staging, giữ nguyên byte.
- Hai GLB linh-drafts.glb và khang-drafts.glb chứa thêm S002_MAIN và S003_MAIN.

## Lệnh đã chạy

```text
git fetch origin
git switch nhatdoankhanh/task-0023-home-linh
git merge --ff-only origin/nhatdoankhanh/task-0023-home-linh
git restore --source=main --worktree -- assets/exports/signs/staging/S002-technical-draft.glb assets/exports/signs/staging/S003-technical-draft.glb
npm.cmd ci
node tools/retarget-sign-drafts.mjs assets/exports/signs assets/previews/TASK-0033-nhat-signs
npm.cmd run sync:technical-assets
npm.cmd run sync:technical-assets:check
npm.cmd run dev --workspace @hci-sign/web -- --host 127.0.0.1 --port 4173 --strictPort
npm.cmd run typecheck
npm.cmd run lint
node assets/previews/TASK-0033-nhat-signs/check.mjs
node assets/previews/TASK-0033-nhat-signs/compare.mjs
git diff --check
```

## Kiểm tra

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| GLB đồng bộ | SHA-256 bản web khớp staging | PASS |
| Clip cũ | Dữ liệu nhị phân và định nghĩa clip cũ khớp b51ce63 trên cả hai nhân vật | PASS |
| Chrome | Bốn tổ hợp S002/S003 với Linh/Khang tải và tua được | PASS |
| TypeScript, ESLint và diff | Thoát mã 0 | PASS |
| Điểm tiếp xúc trong toàn clip và duyệt ngôn ngữ | Chờ nghiệm thu | NOT YET TESTED |

## Bằng chứng

Ảnh kiểm tra và script trong assets/previews/TASK-0033-nhat-signs. Hash SHA-256 nguồn S002 e2d56c320a35610bf52aa1a55afadfb2ca3f1fec82d3455f97b9bd11f2d63a9e và S003 b9cb52e85303e17a2826e7746781a0d64c9a20f5174cbb7d7e810af7182a16b0.

## Git và giới hạn

Báo cáo lập trước commit. Biểu cảm của avatar nguồn nằm ngoài phần chuyển rig tay. Hai ký hiệu vẫn là bản xem thử chờ xác minh ngôn ngữ. Vite chạy ở http://127.0.0.1:4173.

## Nghiệm thu thủ công

- [ ] Chọn lần lượt S002 và S003 trên cả Linh và Khang.
- [ ] So khớp hướng lòng bàn tay và điểm tiếp xúc ở góc chính diện và góc nghiêng trước khi duyệt.

## Bước kế tiếp

Duyệt hai bản chuyển rig theo quy trình nội dung. Không tự động bắt đầu task kế tiếp.
