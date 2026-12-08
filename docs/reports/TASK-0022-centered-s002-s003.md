# TASK-0022 — Căn giữa tay S002–S003 (mã tạm)

- Ngày: 2026-12-08, Asia/Ho_Chi_Minh.
- Nhánh: `fix/s002-s003-hand-alignment`; base `feat/retarget-s002-s003` tại `efda477`.
- Phạm vi: tinh chỉnh bản chuyển thử S002/S003 trên Linh và Khang. Không sửa Master hoặc S004–S006; không xác nhận nội dung ngôn ngữ.
- Trạng thái: PARTIAL — có bản xem kỹ thuật; chưa hoàn tất visual review theo từng frame, kiểm tra tiếp xúc da thực và kiểm chứng ngôn ngữ.

## Thực hiện

Điều chỉnh tùy chọn `--centered-s002-s003` trong `tools/retarget-sign-drafts.mjs`: đưa điểm giữa hai cổ tay gần trục thân trong đoạn chính; đưa tâm bàn tay phải gần tay trái trong đoạn tương tác S003, giữ dịch chuyển ngang nhỏ của nguồn; điều chỉnh hướng bàn tay để giảm gập cổ tay. Với Linh thử dịch hai tay cùng hướng ra trước khi proxy báo va thân, nhằm giữ quan hệ hai tay. Đây là proxy hình học, không thay cho kiểm tra mesh thực.

Tạo hai GLB mới với hậu tố `-centered`, giữ cả bản pilot trước và file Master. Trang xem dùng bản mới cho Linh/Khang; lựa chọn Master vẫn giữ bản gốc. File TASK-0016 chưa tracked được giữ nguyên.

## Kiểm tra và bằng chứng

- Node bundled 24.22.3. `node tools/retarget-sign-drafts.mjs assets/exports/signs assets/exports/signs/staging --centered-s002-s003`: PASS xuất file; `node tools/sync-technical-assets.mjs` và `--check`: PASS.
- `inspectGlb` xác nhận mesh, skin và clip S002/S003 trên hai file: PASS. TypeScript, ESLint và Vitest trang xem (5 test): PASS; ESLint chạy lại sau thay đổi cuối: PASS.
- Browser: đã tải S002/S003 trên Linh/Khang; xem các khung chính diện ở 0,65 s của S002 và 1,1 s của S003. Đây là quan sát chọn mẫu, không phải review liên tục hoặc đủ mọi góc.
- Số đo từ công cụ sau chỉnh: cổ tay cực đại Linh S002 38,9°, S003 54,7°; Khang S002 54,5°, S003 42,9°. Bản pilot trước lần lượt là 96,6°, 76,6°, 64,7°, 76,4°. Proxy thân Linh báo S002 2,6 cm, S003 1,9 cm; vẫn có nguy cơ lấn áo và cần review bằng mesh thực.
- SHA-256 Linh `94478AACBECF0C33D36297D773B4D05BFB176F9BA0E62EE5E837E154F6DD4703`; Khang `4AFAFEFF117AA99B31BAB79191C19F91449B00BD48CC6E26A39DF2F85B62205D`.
- SHA nguồn S002 `E2D56C320A35610BF52AA1A55AFADFB2CA3F1FEC82D3455F97B9BD11F2D63A9E`, S003 `B9CB52E85303E17A2826E7746781A0D64C9A20F5174CBB7D7E810AF7182A16B0`, bundle cũ Linh `DF39C42531C8972F585C42764EF6456C8A172845F6D6648EB4D0144B602CE284`, Khang `687EABB2C46324416880B88790EBA0ACD1A914977F0133EB6E67CE311E676396`; không thay đổi.

## Hạn chế và bàn giao

- Dịch tay theo tâm và tiếp xúc ước lượng có thể làm lệch quỹ đạo nguồn; phải so với Master ở nhiều góc. Chưa chứng minh hai lòng bàn tay chạm đúng mặt da hoặc không xuyên nhau; cổ tay vẫn có góc tới gần 55°.
- [ ] Thảo xem đủ bốn bản ở tốc độ thường/chậm, chính diện và nghiêng, so với Master và góp ý.
- [ ] Huy Anh/Miền rà sát tiếp xúc và biến dạng theo từng frame; điều chỉnh nếu cần.
- [ ] Người thành thạo kiểm chứng ý nghĩa, biến thể và biểu cảm trước khi dùng làm học liệu.
- Chưa push/merge. Nhánh và mã task là bản làm việc cục bộ.
