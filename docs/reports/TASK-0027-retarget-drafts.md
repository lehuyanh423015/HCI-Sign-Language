# TASK-0027 — Bản dựng S004–S006 cho Linh và Khang

Ngày 29/11/2026 theo Asia/Saigon. Trạng thái PASS cho xem trước kỹ thuật. Nhánh `nhatdoankhanh/task-0027-retarget-drafts`, base SignQuest `216f6a6`, tích hợp `main` ở `a7584a3`. Ban đầu workspace ở `main` và chỉ có `.agents/` ngoài Git.

## Phạm vi, triển khai và môi trường

Chuyển ba bản nháp mới từ GLB của nhóm sang Linh và Khang. `tools/retarget-sign-drafts.mjs` đọc clip đã bake, lấy mẫu 30 FPS, chuyển vị trí cổ tay theo tỷ lệ vai và chiều dài tay, giải khuỷu tay và chuyển hướng lòng bàn tay cùng các khớp ngón. Rig Khang có một số xương ngón độc lập nên bản xuất có thêm kênh vị trí để đi theo cổ tay.

Hai GLB staging `linh-drafts.glb` và `khang-drafts.glb` chứa các clip S004–S006. `sync-technical-assets.mjs` cấp chúng cho selector Bản dựng trong `SignAnimationPreviewPage.tsx`. Camera dùng bố cục thân trên cho clip ký hiệu. Bản nguồn S004–S006 giữ đúng nội dung từ main. Node 24.21.0, Three.js, Vite và Chrome headless. Baseline Blender 5.2.4 LTS + MPFB 2.0.18, lần này đọc dữ liệu GLB trực tiếp.

## Lệnh đã chạy

```powershell
git merge --no-ff --no-commit main
node tools/retarget-sign-drafts.mjs assets/exports/signs assets/previews/TASK-0027-drafts
Copy-Item -LiteralPath assets/previews/TASK-0027-drafts/linh-drafts.glb,assets/previews/TASK-0027-drafts/khang-drafts.glb -Destination assets/exports/signs/staging
npm run sync:technical-assets
npm run sync:technical-assets:check
npm run lint
npm run build
npm test
node assets/previews/TASK-0027-drafts/check.mjs
git diff --cached --check
```

## Kiểm tra và bằng chứng

| Kiểm tra | Kết quả | Trạng thái |
|---|---|---|
| Bảo toàn nguồn S004–S006 | Git diff với main trên đường dẫn GLB và Blender nguồn rỗng | PASS |
| GLB và đồng bộ | Khronos validator 0 lỗi, Linh có 8 cảnh báo và Khang có 11. SHA-256 web khớp staging | PASS |
| Chrome | Nạp đúng clip, tua đến giữa clip và lưu ảnh cho cả sáu tổ hợp | PASS |
| Lint, build và test | 18 bài test đạt | PASS |
| Chính xác điểm chạm, giao nhau lưới trên toàn clip và ngôn ngữ | Chờ rà soát | NOT YET TESTED |

Ảnh Chrome nằm trong `assets/previews/TASK-0027-drafts/`. SHA-256 Linh `38bb324bff102668871af44da3fb80ef6f97ed2293ccf3cff32098d88291784f` và Khang `79d5bd70ccb88df7dc5e134ba750e706a057750b99cf1d3f1c6ef844d40d6e34`.

## Giới hạn, nghiệm thu và Git

Lần chuyển này tập trung vào tay và ngón. Chuyển động đầu và biểu cảm của bản nguồn chưa được chuyển. Các điểm chạm cần đánh giá riêng theo hình học của hai nhân vật, đặc biệt S004 và S006. Không có blocker để mở bản xem trước kỹ thuật. Hash commit trong phản hồi cuối.

- [ ] Chọn S004–S006. So sánh Linh và Khang ở 0,5× và nhìn nghiêng để đánh giá điểm chạm.
- [ ] Đối chiếu nguồn và yêu cầu người thành thạo kiểm chứng trước khi dùng trong bài học.
