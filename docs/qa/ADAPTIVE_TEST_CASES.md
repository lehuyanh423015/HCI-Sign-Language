# Phiếu kiểm thử Adaptive Learning trên web

Người kiểm thử: ..............................  Ngày: ..............................  Trình duyệt: ..............................

Phiếu này hướng dẫn kiểm tra bằng thao tác trên web. Cập nhật ngày 13/12/2026: TC-W01–W07 đã chạy tự động trên Edge trong phiên trình duyệt mới; TC-W08–W10 chưa chạy vì máy chủ thử nghiệm chưa có câu hỏi và ký hiệu được duyệt. Các ca dùng chuyển động hình học để mô phỏng, không phải sáu ký hiệu thật và không xác nhận nội dung ngôn ngữ ký hiệu.

## Chuẩn bị

1. Chạy web theo hướng dẫn của nhóm, mở địa chỉ web hiện trong terminal trong một **cửa sổ ẩn danh mới**, rồi đăng nhập bằng tài khoản thử.
2. Trong cùng cửa sổ đã đăng nhập, mở đường dẫn `/demo` (ví dụ `http://localhost:5173/demo` nếu web chạy ở cổng 5173). Giữ cửa sổ này mở trong suốt TC-W01–TC-W07: đóng tất cả cửa sổ ẩn danh có thể làm mất dữ liệu demo.
3. Trên thanh đầu trang, tại **Hồ sơ minh họa**, chọn **Hồ sơ A**. Hồ sơ A/B trong phần này là hồ sơ demo trên thiết bị, không phải tài khoản đăng nhập. Nếu mục chọn chưa hiện, kiểm tra lại địa chỉ có `/demo` hoặc `?demo=1`.
4. Đáp án mô phỏng: chấm đi trái–phải là **Theo chiều ngang**; chấm đi lên–xuống là **Theo chiều dọc**. Chọn đáp án còn lại để cố ý trả lời sai.
5. Chạy các ca **TC-W01 đến TC-W07 theo thứ tự** vì ca sau dùng dữ liệu ca trước. Cột “Đến hạn hôm nay” là danh sách cần ôn; “Lịch sử trả lời” là phần bên dưới, có thể vẫn hiển thị các mục chưa đến hạn.

Khi chạy tự động `tools/tests/adaptive-web.browser.cjs`, cung cấp `TASK_TEST_EMAIL`, `TASK_TEST_PASSWORD`, `TASK_WEB_BASE`, `TASK_PLAYWRIGHT_PATH` và `TASK_BROWSER_PATH` qua biến môi trường. Dùng tài khoản thử trên máy chủ với cơ sở dữ liệu thử riêng; không lưu thông tin đăng nhập vào mã nguồn.

Sau mỗi ca, ghi điều thực sự nhìn thấy và chọn **Đạt** nếu khớp hoàn toàn, **Không đạt** nếu khác, hoặc **Chưa kiểm tra** nếu bị chặn. Có thể ghi thêm ảnh chụp màn hình và lỗi vào cột kết quả.

## Kiểm tra bằng hồ sơ mô phỏng

| Mã / luật | Các bước bấm trên web | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-W01 / AD-01 | 1. Ở Hồ sơ A, mở `/demo`, bấm **Bắt đầu mô phỏng** → **Bắt đầu**.<br>2. Với câu chấm chuyển động ngang, chọn **Theo chiều dọc** → **Xác nhận**.<br>3. Bấm **Câu tiếp theo**, trả lời đúng câu chuyển động dọc → **Xác nhận** → **Xem kết quả** → **Xem lịch ôn**. | Khi trả lời sai có thông báo chưa đúng. Trong **Đến hạn hôm nay**, có “Chuyển động ngang” kèm nút **Ôn ngay**; chuyển động dọc vừa trả lời đúng không nằm trong danh sách đến hạn. | Thấy thông báo chưa đúng; ngang xuất hiện trong danh sách đến hạn, dọc không xuất hiện. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W02 / AD-01 | 1. Trong lịch ôn Hồ sơ A sau TC-W01, bấm **Ôn ngay** ở “Chuyển động ngang” → **Bắt đầu**.<br>2. Chọn sai **Theo chiều dọc** → **Xác nhận** → **Xem kết quả** → **Xem lịch ôn**. | “Chuyển động ngang” vẫn có một dòng trong danh sách đến hạn và hiển thị **mức ưu tiên 2**; không có hai dòng trùng nhau trong cùng danh sách. | Ngang chỉ có một dòng đến hạn, hiển thị mức ưu tiên 2. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W03 / AD-02 | 1. Mở lại `/demo` ở cùng cửa sổ, giữ Hồ sơ A → **Bắt đầu mô phỏng** → **Bắt đầu**.<br>2. Trả lời đúng câu chuyển động ngang; bấm **Câu tiếp theo**.<br>3. Với chuyển động dọc, cố ý chọn **Theo chiều ngang** → **Xác nhận** → **Xem kết quả** → **Xem lịch ôn**. | Trong **Đến hạn hôm nay**, “Chuyển động ngang” đứng trước “Chuyển động dọc”: ngang có ưu tiên được giữ từ hai lần sai, dọc vừa sai một lần và hiển thị ưu tiên 1. | Ngang đứng trước dọc; dọc hiển thị mức ưu tiên 1. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W04 / AD-03 | 1. Tại lịch ôn sau TC-W03, bấm **Ôn ngay** ở “Chuyển động ngang” → **Bắt đầu**.<br>2. Chọn đúng **Theo chiều ngang** → **Xác nhận** → **Xem kết quả** → **Xem lịch ôn**. | “Chuyển động ngang” vẫn còn trong **Đến hạn hôm nay**, vì mới ôn đúng một lần. Phần lịch sử ghi lần gần nhất là **Đúng**. | Sau một lần ôn đúng, ngang vẫn đến hạn và lịch sử ghi Đúng. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W05 / AD-03 | 1. Tiếp TC-W04, bấm lại **Ôn ngay** ở “Chuyển động ngang” → **Bắt đầu**.<br>2. Chọn đúng **Theo chiều ngang** → **Xác nhận** → **Xem kết quả** → **Xem lịch ôn**. | “Chuyển động ngang” không còn trong **Đến hạn hôm nay**, nhưng còn trong **Lịch sử trả lời**, với ngày hẹn ôn là ngày tiếp theo theo giờ địa phương. “Chuyển động dọc” vẫn đến hạn. | Sau hai lần ôn đúng, ngang rời danh sách đến hạn, còn trong lịch sử với ngày hẹn hôm sau; dọc vẫn đến hạn. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W06 / AD-04 | 1. Trong cùng cửa sổ, mở `/demo`, đổi sang **Hồ sơ B** trên thanh đầu trang.<br>2. Bấm **Lịch ôn minh họa**. | B không thấy lịch sử của A. Với cửa sổ ẩn danh mới và B chưa học, trang báo **Bạn chưa có lịch sử học**. | Hồ sơ B mới báo chưa có lịch sử và không thấy lịch sử A. | ĐẠT (EDGE TỰ ĐỘNG) |
| TC-W07 / AD-04 | 1. Ở Hồ sơ B, mở `/demo` → **Bắt đầu mô phỏng** → **Bắt đầu**.<br>2. Trả lời đúng chuyển động ngang; trả lời sai chuyển động dọc → **Xem kết quả** → **Xem lịch ôn**.<br>3. Đổi sang Hồ sơ A và xem lịch ôn; nhấn **F5** để tải lại.<br>4. Đổi lại Hồ sơ B và xem lịch ôn. | B có chuyển động dọc cần ôn. A vẫn có dữ liệu riêng từ các ca trước; sau F5 dữ liệu A còn. Đổi lại B vẫn thấy dữ liệu riêng của B. | B có dọc cần ôn; chuyển về A và F5 vẫn giữ lịch sử A; chuyển lại B giữ lịch sử B. | ĐẠT (EDGE TỰ ĐỘNG) |

## Kiểm tra bằng tài khoản thật

Chỉ chạy phần này khi web có câu hỏi và ký hiệu **đã được duyệt**, có hai tài khoản thử A/B và cả hai kết nối cùng máy chủ. Hồ sơ demo A/B ở trên không thay thế tài khoản đăng nhập. Nên dùng tài khoản thử, không cần xóa lịch sử hiện có của bất kỳ người dùng nào.

| Mã / luật | Các bước bấm trên web | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-W08 / AD-01, AD-04 | 1. Đăng nhập tài khoản thử A.<br>2. Vào **Luyện tập** → **Kiểm tra nhận biết**, chọn một câu đã duyệt và cố ý trả lời sai → **Xác nhận**.<br>3. Hoàn tất lượt kiểm tra → **Xem lịch ôn**. | Ký hiệu vừa trả lời sai xuất hiện trong danh sách đến hạn của tài khoản A. | Chưa chạy: danh mục thử nghiệm không có câu hỏi và ký hiệu được duyệt; cần hai tài khoản thử. | CHƯA KIỂM TRA |
| TC-W09 / lưu lịch sử | 1. Sau TC-W08, bấm **Tài khoản** → **Đăng xuất**.<br>2. Đăng nhập lại bằng tài khoản A.<br>3. Vào **Ôn tập** và tìm ký hiệu vừa trả lời sai. | Lịch sử và mục cần ôn của A vẫn còn sau khi đăng nhập lại. | Chưa chạy: danh mục thử nghiệm không có câu hỏi và ký hiệu được duyệt; cần hai tài khoản thử. | CHƯA KIỂM TRA |
| TC-W10 / AD-04 | 1. Sau TC-W09, đăng xuất A.<br>2. Đăng nhập B, vào **Ôn tập**, quan sát lịch sử riêng của B.<br>3. Đăng xuất B, đăng nhập lại A, vào **Ôn tập**. | B chỉ thấy lịch sử của B, không tự xuất hiện kết quả vừa tạo riêng cho A. Khi đăng nhập lại A, kết quả của A vẫn còn. Nếu B đã có lịch sử từ trước, so sánh với lịch sử trước khi thử thay vì mặc định B trống. | Chưa chạy: danh mục thử nghiệm không có câu hỏi và ký hiệu được duyệt; cần hai tài khoản thử. | CHƯA KIỂM TRA |

## Giới hạn và kiểm tra kỹ thuật

- Lịch ôn trên giao diện chỉ hiển thị **ngày**, không hiển thị giờ/phút hẹn ôn. Mức ưu tiên cũng không được hiển thị sau mọi trạng thái; không kết luận các giá trị ẩn chỉ từ giao diện.
- Kiểm tra chính xác thời điểm đến hạn, múi giờ, dữ liệu hỏng, version, giá trị âm, dữ liệu cũ hay khoảng 3/7 ngày cần kiểm thử kỹ thuật hoặc chờ đến ngày tương ứng. Các ca đó được giữ trong [bộ kiểm thử kỹ thuật](ADAPTIVE_TEST_CASES_TECHNICAL.md).
- Khoảng 1/3/7 ngày là chính sách demo của bản hiện tại, chưa chứng minh hiệu quả sư phạm. Việc thử giao diện ở đây không thay thế kiểm chứng nội dung ký hiệu.
