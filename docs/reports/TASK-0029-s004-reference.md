# TASK-0029 — Đối chiếu video và chỉnh S004

- Ngày 29/11/2026 theo Asia/Saigon
- Nhánh codex/task-0029-s004-reference, base e09249d
- Phạm vi thử nghiệm S004 “Giúp đỡ” trên Linh và Khang
- Trạng thái PARTIAL cho nghiệm thu nội dung

## Tóm tắt

Đối chiếu năm khung video W01497B từ QIPEDC và hai mục từ VSDIC. Video ghi “Kí hiệu Miền Bắc” và thể hiện nắm phải ngón cái dựng trên lòng bàn tay trái, hai tay nâng lên rồi hạ xuống. Mục Lâm Đồng (2664) và Bình Dương (2665) đều dùng hai nhịp vỗ khuỷu trái, khác nhau về hướng lòng bàn tay trái. Giữ mẫu QIPEDC mà dự án đã dùng để tạo GLB nguồn.

## Hiện trạng ban đầu

Base e09249d, origin lehuyanh423015/HCI-Sign-Language. Chỉ có .agents/ ngoài Git trước khi làm. Không thay tệp Blender, GLB nguồn hoặc trạng thái duyệt.

## Môi trường

Node v24.21.0, Three.js từ workspace, Chrome headless. Baseline Blender 5.2.4 LTS và MPFB 2.0.18. Task đọc GLB đã bake từ nguồn MediaPipe của dự án. Video công khai QIPEDC chỉ quay thân trên, còn Motion2MixamoRig yêu cầu đầu vào thấy toàn thân. Không chạy Motion2MixamoRig trong lần thử này.

## Thay đổi và tệp

tools/retarget-sign-drafts.mjs đặt cổ tay phải theo cổ tay trái trong hệ tọa độ của lòng bàn tay trái. Dùng kích thước lòng bàn tay theo từng nhân vật và tăng giảm trọng số ở đầu cuối pha chạm. Tái xuất hai GLB staging linh-drafts.glb và khang-drafts.glb.

## Lệnh đã chạy

```text
curl.exe -fL --max-time 20 -o assets/previews/TASK-0029-s004/W01497B.mp4 https://qipedc.moet.gov.vn/videos/W01497B.mp4
node tools/retarget-sign-drafts.mjs assets/exports/signs assets/previews/TASK-0029-s004
npm run sync:technical-assets
npm run sync:technical-assets:check
node assets/previews/TASK-0029-s004/compare.mjs
node assets/previews/TASK-0029-s004/check.mjs
npm run lint
git diff --check
```

## Kiểm tra

| Check | Bằng chứng | Trạng thái |
|---|---|---|
| Nguồn video | Mở các khung 0,30 / 0,58 / 0,90 / 1,32 / 1,85 giây | PASS |
| Phạm vi GLB | Khớp byte bên ngoài dữ liệu đầu ra S004_MAIN khi so với e09249d trên cả hai model | PASS |
| Đồng bộ | GLB public khớp staging | PASS |
| Chrome | Tải, tua S004 và xem ảnh chính diện ở 1,2 giây cho cả hai model | PASS |
| ESLint và git diff | Không có lỗi | PASS |
| Tiếp xúc bề mặt xuyên suốt, góc nghiêng và duyệt ngôn ngữ | Cần xem toàn clip ở nhiều góc với người ký hiệu | NOT YET TESTED |

## Nguồn và bằng chứng

- https://qipedc.moet.gov.vn/videos/W01497B.mp4
- https://tudienngonngukyhieu.com/tu-ngu/giup-do-2664
- https://tudienngonngukyhieu.com/tu-ngu/giup-do-2665
- Bằng chứng cục bộ trong assets/previews/TASK-0029-s004. Video tham chiếu và ảnh trích nằm trong thư mục Git bỏ qua.
- SHA-256 GLB nguồn S004 4732422B65DAA12D3813676EF1219A741A85E5DC0F0F9940218AFFA4427B3C5F

## Giới hạn và blockers

Trong đoạn áp dụng toàn phần, sai số vị trí cổ tay so với mục tiêu kỹ thuật giảm 9,5 → 0,0 cm ở Linh theo độ làm tròn và 1,9 → 1,7 cm ở Khang do giới hạn tầm với. Đây là số đo cổ tay. Khoảng cách giữa bề mặt hai bàn tay và độ tự nhiên khi phát toàn clip cần kiểm tra thêm. Duyệt ngôn ngữ vẫn đang chờ.

## Git

Nhánh codex/task-0029-s004-reference. Báo cáo lập trước commit, mã commit ghi khi bàn giao.

## Nghiệm thu thủ công và bước kế tiếp

- [ ] Tua S004 ở góc chính diện và góc nghiêng cho cả hai nhân vật. Đối chiếu vị trí ngón cái, lòng bàn tay và nhịp nâng hạ với video.
- [ ] Người dùng ký hiệu xác nhận bản thể hiện trước khi dùng trong bài học.

Không tự động bắt đầu task kế tiếp.
