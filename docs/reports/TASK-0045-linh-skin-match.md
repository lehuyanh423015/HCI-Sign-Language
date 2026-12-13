# TASK-0045 — Đồng bộ màu da Linh S001–S003

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: fix/linh-skin-match / 02e73a0 (dựa trên feat/recognition-quiz-preview).
- Phạm vi: điều chỉnh vật liệu da phần cơ thể trong trình xem Linh S001–S003 giống thông số tham chiếu S004; không sửa GLB hoặc chuyển động.
- Tổng thể: PARTIAL — kiểm thử tự động và đối chiếu ảnh đạt; chờ người dùng xem trực tiếp.

## Executive summary

S001–S003 trước đây dùng vật liệu body không nhận ánh sáng, còn S004 dùng vật liệu có ánh sáng và màu ấm hơn. Trình xem thay vật liệu da cơ thể của ba file Linh bằng các thông số tương ứng S004 khi tải, giúp bàn tay có độ tương phản rõ hơn. Không đổi các vật liệu quần áo, mặt, tóc, Khang hoặc mô hình S004–S006.

## Initial repository status

Tạo nhánh từ feat/recognition-quiz-preview ở 02e73a0, giữ phần câu hỏi trên nhánh nền. Tệp không theo dõi docs/reports/TASK-0016-thao-sign-metadata.md của người dùng được giữ nguyên. Origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, React 19.3.1, Three.js 0.187.0, Vite 8.3.8, Edge headless và Playwright. Ảnh đối chiếu trên server 127.0.0.1:5182, tài khoản thử và SQLite riêng. Không sửa GLB.

## Implemented changes

- Dùng vật liệu MeshStandardMaterial với base color [1,0.9,0.82], emissive [0.35,0.315,0.287], roughness 0.9, metalness 0 và normal map tương ứng S004.
- Giữ texture, alpha và mặt hiển thị; chỉ áp dụng các URL Linh S001–S003 và material body được chỉ định. Cách xử lý áp dụng cả trang xem trước và trình kiểm tra khi dùng cùng model.
- S001–S004 có cùng hash texture da và normal map; không chạm file nguồn.

## Created and modified files

- apps/web/src/components/viewer/TechnicalViewer.tsx
- apps/web/src/components/viewer/linhSkin.ts
- apps/web/tests/linh-skin.test.ts
- docs/reports/TASK-0045-linh-skin-match.md

## Commands actually executed

```text
git switch -c fix/linh-skin-match
npm run typecheck
npm run lint
npm run test --workspace @hci-sign/web
npm run build
node <temporary capture_linh_skin.cjs>  # trước/sau, Linh S001–S004 ở 0,8 giây
node <temporary verify_all_skin.cjs>  # Edge headless, 12 lựa chọn
git diff --check
```

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Typecheck, lint, build | Các lệnh trên; build có cảnh báo chunk lớn | PASS |
| Test web | 7 file, 26 test; có kiểm tra ba model mục tiêu và ba model không đổi | PASS |
| Tải và phát | Edge headless: 12 lựa chọn S001–S006 của Linh/Khang sẵn sàng và thời gian chạy | PASS |
| Đối chiếu hình tĩnh | Ảnh trước/sau S001–S003 cho thấy da khác; S004 so sánh ảnh cùng mốc không khác pixel | PASS |
| Người dùng tự quan sát | Chờ người dùng xem trực tiếp các góc và chuyển động | NOT YET TESTED |
| Kiểm chứng ngôn ngữ | Không thuộc phạm vi điều chỉnh màu | NOT YET TESTED |

## Evidence and generated artifacts

Ảnh tạm ở `%TEMP%/hci-linh-before/` và `%TEMP%/hci-linh-after/`, mốc 0,8 giây, Edge headless. Hash texture da bốn model: bd663c72451408e85147a6cd67270ceb12493af55b02e43a74687558db4711d9. Hash normal map: 15c851c8f27cf4375f0dcb2edc8658392561ea94cb45f591c87d493b1a571231. Không commit ảnh tạm hoặc thay đổi GLB.

## Known issues and limitations

Mức độ giống chịu ảnh hưởng ánh sáng, góc nhìn và tư thế; kết quả ảnh tĩnh không thay thế nhận xét trực tiếp của người dùng. Điều chỉnh dựa trên tên vật liệu và URL hiện tại; nếu file hoặc tên đổi cần kiểm tra lại. Cảnh báo track xương má của Khang đã có từ trước. Đây chỉ là chỉnh hiển thị, không thay đổi nội dung hay phê duyệt ký hiệu.

## Git branch and commit information

Report trước commit; hash cuối ghi trong phản hồi. Nhánh này dựa trên nhánh câu hỏi chưa push; chưa push hoặc merge.

## Outstanding blockers

Chờ người dùng kiểm tra và phản hồi về màu, độ rõ bàn tay.

## Owner manual acceptance checklist

- [ ] Vào trang xem trước, chọn Linh và lần lượt S001–S004.
- [ ] So sánh màu da, độ rõ bàn tay; thử xem chậm và xoay góc.
- [ ] Kiểm tra các câu hỏi dùng mô hình Linh nếu cần.

## Next recommended tasks

Nhận phản hồi trực quan và tinh chỉnh thêm nếu cần; sau đó chia sẻ nhánh theo yêu cầu.
