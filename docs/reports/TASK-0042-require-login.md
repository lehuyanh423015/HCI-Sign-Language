# TASK-0042 — Yêu cầu đăng nhập để vào các trang bên trong

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/require-login-for-pages / 7a83d35.
- Phạm vi: điều hướng web theo trạng thái tài khoản; trang chủ công khai, các trang chức năng yêu cầu đăng nhập. Không thay đổi dữ liệu người dùng hoặc học liệu.
- Tổng thể: PASS cho kiểm tra tự động và luồng thử Edge; cần người dùng tự nghiệm thu giao diện.

## Executive summary

Khách vẫn xem được hai giao diện trang chủ và trang đăng nhập/đăng ký. Bài học, luyện tập, ôn tập, tiến độ, cài đặt, demo và các trình xem 3D yêu cầu tài khoản, kể cả link mở trực tiếp và `?demo=1`. Đăng nhập hoặc đăng ký xong đưa người dùng về trang đã chọn.

## Initial repository status

main ở 7a83d35, origin github.com/lehuyanh423015/HCI-Sign-Language. Tệp không theo dõi docs/reports/TASK-0016-thao-sign-metadata.md được giữ nguyên. Phiên và tài khoản đang dùng không bị thay đổi bởi kiểm thử.

## Environment and dependencies

Windows; Node 24.24.0, React 19.3.1, Vite 8.3.8, Edge headless với Playwright. Browser test dùng context và SQLite tạm riêng, server port 5178. Không thay đổi file 3D.

## Implemented changes

- Nhóm các route nội bộ dưới RequireAccount, bao gồm demo và preview; quản trị tiếp tục kiểm tra vai trò.
- Trang chủ `/`, `/hoc-tap`, `/phieu-luu` cùng các alias và trang đăng nhập/đăng ký vẫn mở được với khách.
- Giữ đường dẫn và query ban đầu qua cả đăng nhập lẫn đăng ký; sửa trường hợp AccountPage điều hướng về trang chủ khi user vừa thay đổi.
- Điều chỉnh test route và giữ test render component viewer riêng.

## Created and modified files

- apps/web/src/app/AppRoutes.tsx
- apps/web/src/app/Account.tsx
- apps/web/tests/App.test.tsx
- docs/reports/TASK-0042-require-login.md

## Commands actually executed

```text
git switch -c feat/require-login-for-pages
npm run typecheck
npm run lint
npm run test
npm run build
node <temporary verify_signquest_access.cjs>  # Playwright, Edge, SQLite tạm, port 5178
git diff --check
```

Các lượt thử đầu phát hiện xung đột tiêu đề của script và lỗi trang đích sau đăng ký; sau khi sửa và chạy lại, các ca liệt kê dưới đây đạt. Kịch bản được chỉnh để chấp nhận hai biến thể trang chủ sau đăng xuất.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| Typecheck, lint, build | Các lệnh trên; build có cảnh báo chunk lớn | PASS |
| Test dự án | 28 Node tests và 19 web tests | PASS |
| Trang chủ không đăng nhập | Hai giao diện trên Edge | PASS |
| Link nội bộ khi chưa đăng nhập | 24 đường dẫn, kể cả link trực tiếp, demo và quản trị đều về login | PASS |
| Đăng ký/đăng nhập, tải lại, đăng xuất | Quay lại đúng trang kèm query, sau đăng xuất yêu cầu login lại | PASS |
| Phân quyền quản trị | Tài khoản học viên bị từ chối vào admin | PASS |
| Người dùng nghiệm thu trực tiếp | Chờ người dùng mở web | NOT YET TESTED |

## Evidence and generated artifacts

Không có ảnh/video. Test browser dùng email giả và SQLite tạm tại thư mục TEMP; không sử dụng tài khoản hoặc CSDL chính.

## Known issues and limitations

Chốt này bảo vệ các trang qua route giao diện, không phải cơ chế bảo vệ toàn bộ file tĩnh: URL mô hình và tài nguyên public vẫn có thể truy cập trực tiếp nếu biết đường dẫn. API tài khoản/tiến độ tiếp tục dùng kiểm tra phiên phía máy chủ hiện có. Nếu cần bảo vệ nội dung file hoặc triển khai môi trường dùng chung, cần thiết kế bảo vệ phía máy chủ riêng. Cảnh báo chunk lớn khi build không ảnh hưởng test đã chạy.

## Git branch and commit information

Report trước commit; hash cuối ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Không có blocker cho kiểm thử đã thực hiện; chờ người dùng nghiệm thu.

## Owner manual acceptance checklist

- [ ] Đăng xuất, mở trang chủ và xác nhận trang chủ hiển thị.
- [ ] Bấm bản mẫu 3D hoặc bài học, xác nhận web yêu cầu đăng nhập.
- [ ] Đăng nhập, xác nhận web trở lại đúng trang đã chọn.
- [ ] Đăng xuất và thử mở trực tiếp link nội bộ.

## Next recommended tasks

Người dùng xem thử, sau đó chia sẻ thay đổi với nhóm theo yêu cầu.
