# TASK-0041 — Nối hoạt ảnh S002/S003 vào trang xem trước

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: fix/preview-native-signs / 62868f6.
- Phạm vi: nối bốn GLB gốc của Linh/Khang cho S002/S003 vào trang `/technical-sign-preview`; giữ S001 và S004–S006 hiện có. Không duyệt hoặc xuất bản học liệu.
- Tổng thể: PARTIAL — kiểm thử tải và phát tự động đạt; chờ người dùng quan sát và nhận xét chuyển động.

## Executive summary

Trang xem trước trên web hiện chọn trực tiếp GLB native tương ứng ký hiệu và nhân vật cho S002/S003. Các lựa chọn khác tiếp tục dùng dữ liệu xem trước hiện có. Không thay đổi các asset nguồn, câu hỏi hoặc danh mục học liệu.

## Initial repository status

Tạo nhánh từ main 62868f6; nhánh draft câu hỏi feat/draft-quiz-questions được giữ riêng. Có tệp không theo dõi docs/reports/TASK-0016-thao-sign-metadata.md của người dùng, được giữ nguyên. Origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, React 19.3.1, Vite 8.3.8, Edge headless và Playwright bundled. Web local 127.0.0.1:5176.

## Implemented changes

- Mapping S002/S003 theo Linh/Khang trong SignAnimationPreviewPage.tsx; thông tin trang phân biệt bản dựng trực tiếp.
- Đồng bộ bốn GLB native từ assets/exports/signs/native sang public/models/technical bằng script sync có sẵn.
- Chỉ phục vụ trang xem trước kỹ thuật; trạng thái chưa kiểm chứng và cổng xuất bản vẫn giữ nguyên.

## Created and modified files

- apps/web/src/features/technical/SignAnimationPreviewPage.tsx
- tools/sync-technical-assets.mjs
- docs/reports/TASK-0041-native-preview.md
- Bốn bản GLB trong apps/web/public/models/technical là generated, không commit.

## Commands actually executed

```text
git switch -c fix/preview-native-signs main
Get-FileHash assets/exports/signs/native/S002/linh.glb, ...
npm run sync:technical-assets
npm run sync:technical-assets:check
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
node <temporary verify_six_preview.cjs>  # Playwright, Edge headless, local 5176
git diff --check
```

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Đồng bộ và so hash | sync:technical-assets:check | PASS |
| Typecheck, lint, test web | 19 kiểm thử web thành công | PASS |
| Tải S001–S006, Linh/Khang | 12 lựa chọn hiển thị canvas, trạng thái sẵn sàng, thời gian hoạt ảnh tăng trên Edge headless | PASS |
| Người dùng xem chất lượng cử động | Chờ người dùng tự xem và nhận xét | NOT YET TESTED |
| Kiểm chứng ngôn ngữ ký hiệu | Chưa có người kiểm chứng | NOT YET TESTED |

## Evidence and generated artifacts

Hash SHA-256 bốn GLB nguồn trùng bản được đồng bộ:

- S002 Linh: 785f116e57f7df0433a710d323866213251836f261d15548432db4fe2196d014
- S002 Khang: 1b9356fb41e3509078bef907b83094d75c5557216d061eac60b6f9b01b672be6
- S003 Linh: dcce12a230be5a3913367992d3ecb9a1eca0399f72b7ce6b56c4fc9780c4e815
- S003 Khang: 40a4882030ba1490aec63cb73786a1cc16adecd0fbe46429b1d00f3a6673136c

Không có ảnh/video kiểm thử, không nhận định chất lượng hình ảnh từ kết quả tự động.

## Known issues and limitations

Cần chạy `npm run sync:technical-assets` sau khi lấy code để có bản generated trên web. GLB Khang có cảnh báo track xương má đã biết theo docs/handoff/native-animation-S002-S003.md. Người dùng cần tự xem; kết quả canvas và thời gian tăng không xác nhận tư thế, thẩm mỹ hoặc nội dung ngôn ngữ. Danh mục bài học vẫn cần kiểm chứng để xuất bản.

## Git branch and commit information

Report viết trước commit; hash cuối ghi trong phản hồi. Chưa push/merge.

## Outstanding blockers

Chờ người dùng kiểm tra trực quan; kiểm chứng ngôn ngữ không thuộc nhiệm vụ nối trình xem.

## Owner manual acceptance checklist

- [ ] Mở `/technical-sign-preview`, chọn S001–S006 và Linh/Khang.
- [ ] Quan sát S002, S003 với hai nhân vật; ghi nhận các điều cần tinh chỉnh.
- [ ] Xác nhận điều khiển phát, tốc độ và góc xem theo nhu cầu.

## Next recommended tasks

Người dùng quan sát và phản hồi; sau đó đưa thay đổi lên GitHub nếu cần.
