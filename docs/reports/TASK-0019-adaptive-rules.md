# TASK-0019 — Kiểm tra và hoàn thiện luật adaptive (mã tạm)

- Ngày: 2026-12-04, Asia/Ho_Chi_Minh.
- Nhánh/base: `feat/adaptive-rules` từ `main` tại `a7584a3`.
- Phạm vi: xử lý core AD-01–AD-04; không tiếp tục task lưu lịch sử đang tạm dừng, không sửa UI hay học liệu.
- Trạng thái: PARTIAL — kiểm thử core và test tài khoản đạt; chưa kiểm tra hành vi tích hợp trình duyệt và chưa xác nhận hiệu quả sư phạm.

## Bối cảnh và thay đổi

Core đã có sẵn `applyAnswer`, `dueEntries` và `REVIEW_DAYS` (1, 3, 7 ngày, thông số demo). Điều chỉnh để giữ mức sai sau một câu ôn đúng và chỉ xóa mức sai sau hai câu ôn đúng liên tiếp; sắp xếp hạn ôn theo thời điểm thực thay vì chuỗi ISO. Sai vẫn đặt lịch đến hạn ngay; danh sách vẫn lọc theo userId và ưu tiên số lần sai. Không khẳng định triển khai mới toàn bộ core.

Đã thêm `apps/web/tests/adaptive-rules.test.ts` kiểm tra bốn luật, chuỗi đúng/sai, biên đến hạn, múi giờ và phân biệt hai user. Giữ nguyên report TASK-0016 chưa tracked từ trước.

## Môi trường và kiểm tra

- Node bundled v24.22.3, dependencies cài tại task trước. Không thay đổi binary.
- Vitest `adaptive.test.ts` và `adaptive-rules.test.ts`: PASS, 7 test.
- TypeScript `tsc -b apps/web/tsconfig.json --pretty false`: PASS.
- ESLint trên `history.ts` và test mới: PASS.
- `node --test tools/tests/accounts.test.mjs`: PASS.
- Kiểm tra UI, user testing và hiệu quả sư phạm: NOT YET TESTED. Các test case dạng tài liệu chưa được đánh kết quả hàng loạt.

## Giới hạn và bàn giao

- `wrongStreak` hiện đồng thời biểu diễn mức ưu tiên chưa được giải quyết: được giữ sau lần ôn đúng đầu tiên, reset sau lần thứ hai. Cần nhóm review cách gọi và chuyển tiếp khi đúng–sai xen kẽ.
- Trường hợp hạn `null` được đưa lên trước khi cùng mức ưu tiên theo hành vi hiện có; cần nhóm xác nhận policy. Giá trị ngày là demo, không phải kết luận sư phạm.
- [ ] Thảo và Nhật review các quy tắc và thông số.
- [ ] Kiểm tra giao diện cùng phiên đăng nhập khi có web/học liệu phù hợp.
- [ ] Ghi kết quả cụ thể vào bảng test case sau khi chạy từng trường hợp tương ứng.

## Git và bước tiếp theo

Chưa merge hoặc push. Mã task chỉ là tạm. Không tự tiếp tục task lịch sử đã được yêu cầu tạm dừng.
