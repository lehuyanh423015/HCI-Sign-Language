# TASK-0021 — Bản chuyển thử S002–S003 sang Linh và Khang (mã tạm)

- Ngày: 2026-12-08, Asia/Ho_Chi_Minh.
- Nhánh `feat/retarget-s002-s003`, base `feat/sign-preview-integration` tại `3082cfc`.
- Phạm vi: tạo bản chuyển rig thử cho S002 và S003 trên hai nhân vật, tích hợp xem kỹ thuật. Không sửa nguồn Master, không thay S004–S006, không kiểm chứng ngôn ngữ.
- Trạng thái: PARTIAL — bản thử phát được, còn lỗi hình thể/tiếp xúc và cần kiểm tra thủ công trước khi dùng.

## Bối cảnh và thực hiện

Lúc bắt đầu nhánh tích hợp sạch ngoài report TASK-0016 chưa tracked, được giữ nguyên. Nguồn là `S002-technical-draft.glb` và `S003-technical-draft.glb` của Huy Anh; đích là rig nhân vật Linh và Khang. Tùy chọn `--pilot-s002-s003` của `tools/retarget-sign-drafts.mjs` tạo file staging riêng, không ghi đè bundle S004–S006. Nhánh mặc định của công cụ giữ nguyên các ký hiệu trước. Công cụ xử lý Linh hai lượt để tránh lỗi không có dữ liệu làm mượt khi style chưa được cấu hình.

Trang `technical-sign-preview` chọn được Linh, Khang và Master gốc cho S002/S003. Hai bản chuyển được gắn nhãn thử nghiệm và giữ cảnh báo chưa xác minh. Đồng bộ public qua `tools/sync-technical-assets.mjs`.

## Môi trường và lệnh kiểm tra

- Windows, Node bundled 24.22.3.
- `node tools/retarget-sign-drafts.mjs assets/exports/signs assets/exports/signs/staging --pilot-s002-s003`: PASS sau khi sửa điều kiện hai lượt.
- `node tools/sync-technical-assets.mjs`: PASS.
- `inspectGlb` trên hai file pilot cho cả `S002_MAIN` và `S003_MAIN`: PASS cấu trúc mesh/skin/clip.
- TypeScript và ESLint trên file sửa: PASS. `vitest run apps/web/tests/App.test.tsx`: PASS, 5 test.
- Browser: S002/Linh, S002/Khang, S003/Linh, S003/Khang và S003/Master hiển thị trạng thái sẵn sàng đúng clip: PASS. Đây không phải kiểm chứng độ chính xác động tác.
- Visual review đầy đủ, kiểm tra từng frame, so sánh đối chiếu nguồn, 3D Lead và người thành thạo: NOT YET TESTED.

## Bằng chứng và hash

- Linh pilot: `assets/exports/signs/staging/linh-s002-s003-pilot.glb`, SHA-256 `1BABA69FDFF1798AB7ECC9EA90924BD2FFDEFD8070D4B8ED27250D41A1B074B0`.
- Khang pilot: `assets/exports/signs/staging/khang-s002-s003-pilot.glb`, SHA-256 `8BD0C8114137A6E68BF24D0DA651FB5192B0F3D511F9CA115FF6AC72B022A040`.
- Nguồn trước và sau không đổi: S002 `E2D56C320A35610BF52AA1A55AFADFB2CA3F1FEC82D3455F97B9BD11F2D63A9E`, S003 `B9CB52E85303E17A2826E7746781A0D64C9A20F5174CBB7D7E810AF7182A16B0`; bundle cũ Linh `DF39C42531C8972F585C42764EF6456C8A172845F6D6648EB4D0144B602CE284`, Khang `687EABB2C46324416880B88790EBA0ACD1A914977F0133EB6E67CE311E676396`.

## Hạn chế và checklist

- Phép chuyển tổng quát chưa có hiệu chỉnh động tác riêng cho S002/S003. Số đo của công cụ: cổ tay cực đại Linh S002 96,6°, Linh S003 76,6°, Khang S002 64,7°, Khang S003 76,4°. Proxy báo lấn thân Linh S002 6,7 cm, S003 3,0 cm; khoảng cách cổ tay nhỏ nhất S003 là 9,5 cm trên Linh và 14,6 cm trên Khang. Các số đo này là cảnh báo kỹ thuật, không xác nhận vị trí bề mặt bàn tay.
- [ ] Xem hai góc và so với Master/nguồn: hai bàn tay S003 có chạm và chuyển động cọ rõ không; S002 có đặt tay đúng vùng miệng không.
- [ ] 3D Lead tinh chỉnh cổ tay, va chạm thân/áo, hình dạng ngón, khép vòng; đo và xem lại từng frame.
- [ ] Người thành thạo kiểm chứng nội dung, biến thể và biểu cảm. Không đưa bản thử vào học liệu được duyệt.
- Chưa push/merge; tên task tạm. Người dùng có thể xem tại `/technical-sign-preview`.
