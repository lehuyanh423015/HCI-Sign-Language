# Test case cho Rule-Based Adaptive Learning

- Người phụ trách: Đỗ Phương Thảo; phạm vi: bốn luật AD-01–AD-04 và lưu lịch sử liên quan.
- Cơ sở: `docs/contracts/adaptive-contract.md`. Đây là kế hoạch kiểm thử, **không phải kết quả chạy test**. Hai cột kết quả thực tế và trạng thái để trống cho lần kiểm thử sau; hiện chưa có case nào được chạy.
- Mục tiêu: kiểm tra lịch sử trả lời, ưu tiên ôn, lịch ôn và tách biệt dữ liệu giữa hai người học. Quy tắc là demo, chưa chứng minh hiệu quả sư phạm.

## Điều kiện chung

- Các mã S001–S006 tồn tại; đây là ID kiểm thử, không khẳng định nội dung ký hiệu đã được duyệt.
- Hai người học dùng `userId` là `demo-a` và `demo-b`; mỗi người có lịch sử riêng. Dữ liệu kiểm thử không chứa thông tin cá nhân.
- Dùng thời gian cố định `T = 2026-12-10T10:00:00+07:00`. Trước T một giờ là `09:00`, sau T một giờ là `11:00`, cùng ngày và múi giờ.
- Trừ khi ca kiểm thử nêu khác, lịch sử trống, dữ liệu hợp lệ và sign được chỉ định là S001. Kiểm tra các trường `userId`, `signId`, `correctStreak`, `wrongStreak`, `lastResult`, `lastReviewedAt`, `nextReviewAt`.
- Luôn truyền `now` cố định vào hàm; không dựa vào đồng hồ thực. `priority` càng lớn càng được ưu tiên. Chưa tự đặt số điểm hoặc khoảng giãn lịch cụ thể.

## AD-01 — Đưa ký hiệu trả lời sai vào ôn tập

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-01 | `demo-a` chưa có S001; trả lời sai tại T. | Tạo một entry cho `demo-a`/S001; `wrongStreak=1`, `correctStreak=0`, `lastResult=wrong`, `lastReviewedAt=T`, `nextReviewAt=T`; S001 có thể được chọn ôn ngay. |  |  |
| TC-02 | S001 của `demo-a` có `wrongStreak=1`, `correctStreak=0`; trả lời sai tại T. | Cập nhật entry hiện có, không tạo bản sao; `wrongStreak=2`, `correctStreak=0`, `lastResult=wrong`, `lastReviewedAt=T`, `nextReviewAt=T`. |  |  |
| TC-03 | S001 của `demo-a` có `correctStreak=1`, `wrongStreak=0`; trả lời sai tại T. | `correctStreak=0`, `wrongStreak=1`, `lastResult=wrong`, `nextReviewAt=T`; việc sai làm ngắt chuỗi đúng. |  |  |

## AD-02 — Tăng ưu tiên khi sai liên tiếp

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-04 | `demo-a`: S001 sai một lần, S002 sai hai lần; cả hai đến hạn tại T; tạo danh sách ôn tại T. | `priority(S002) > priority(S001)`; S002 đứng trước S001; cả hai priority không âm. |  |  |
| TC-05 | `demo-a`: S001 đã sai một lần và đến hạn; ghi nhận sai lần hai rồi tính lại danh sách tại T. | `wrongStreak` tăng lên 2; ưu tiên của S001 cao hơn ưu tiên của chính nó ở trạng thái sai một lần; priority không âm. |  |  |
| TC-06 | Tạo các candidate hợp lệ với chuỗi sai và đúng khác nhau, gồm trường hợp sau khi đã giảm ưu tiên. | Mọi giá trị priority đều lớn hơn hoặc bằng 0; không tự quy định điểm số cụ thể. |  |  |

## AD-03 — Giãn lịch khi đúng liên tiếp trong phiên ôn

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-07 | `demo-a` ôn S001 đang có `wrongStreak=2`, `correctStreak=0`, đến hạn tại T; trả lời đúng một lần. | `correctStreak=1`, `lastResult=correct`; chưa coi là đã đạt điều kiện **hai** lần đúng liên tiếp. Các thay đổi khác thực hiện theo policy đã chốt, không tự giả định. |  |  |
| TC-08 | Tiếp TC-07: trả lời đúng lần thứ hai liên tiếp trong phiên ôn tại thời gian T2. | `correctStreak=2`, `wrongStreak=0`; `nextReviewAt` ở tương lai so với T2 theo hằng số demo được cấu hình; priority giảm so với trước khi hoàn thành chuỗi đúng và không âm. |  |  |
| TC-09 | Trong phiên ôn, chuỗi trả lời là đúng → sai → đúng. | Khi sai, `correctStreak` về 0 theo AD-01; sau câu đúng cuối chuỗi đúng mới là 1, không áp dụng điều kiện hai câu đúng liên tiếp. |  |  |
| TC-10 | Hai câu đúng liên tiếp trong phiên ôn tại T, policy giãn lịch demo được cấu hình và có test riêng. | `nextReviewAt` đúng bằng thời điểm tính từ T theo hằng số policy; kiểm tra với giờ có múi giờ ISO, không gán số ngày khi policy chưa được chọn. |  |  |

## AD-04 — Lập danh sách ôn theo người và thời điểm

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-11 | `demo-a`: S001 đến hạn 09:00, S002 đến hạn đúng T, S003 đến hạn 11:00; lập danh sách tại T. | Có S001 và S002, kể cả biên `nextReviewAt == T`; không có S003. |  |  |
| TC-12 | S001 của `demo-a` có `nextReviewAt=null` và được xác định là cần ôn; lập danh sách tại T. | Có S001 trong danh sách theo AD-04. Cách nhận diện “cần ôn” phải được thống nhất khi triển khai. |  |  |
| TC-13 | `demo-a`: S001 priority cao hơn S002; cả hai đến hạn, S001 đến hạn muộn hơn S002. | S001 đứng trước S002 vì priority là tiêu chí sắp xếp đầu tiên. |  |  |
| TC-14 | `demo-a`: S001 và S002 cùng priority; S001 đến hạn 09:00, S002 đến hạn T. | S001 đứng trước S002 vì đến hạn sớm hơn khi cùng priority. |  |  |
| TC-15 | S001 của `demo-a` đã đến hạn; S002 của `demo-b` cũng đến hạn. Lần lượt tạo danh sách cho từng người tại T. | Danh sách `demo-a` chỉ chứa S001 của A; danh sách `demo-b` chỉ chứa S002 của B; không lẫn dữ liệu. |  |  |
| TC-16 | Cùng S001: `demo-a` sai hai lần; `demo-b` chỉ sai một lần. Lưu và tải lại từng người, sau đó lập hai danh sách. | Mỗi người giữ streak và priority tính từ lịch sử riêng; việc cập nhật A không đổi dữ liệu B, kể cả sau tải lại. |  |  |
| TC-17 | `demo-a`: entry đến hạn `2026-12-10T03:00:00Z`; gọi với T `2026-12-10T10:00:00+07:00`. | Entry được chọn vì hai timestamp là cùng thời điểm; so sánh theo thời điểm thực, không so chuỗi văn bản đơn thuần. |  |  |

## Dữ liệu và lưu trữ liên quan

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-18 | Lưu entry của A; tải lại adapter với cùng userId. | Dữ liệu được khôi phục đúng từ namespace `hci-vsl:adaptive:v1:demo-a`, envelope có `version`, `updatedAt` và `entries`. |  |  |
| TC-19 | Storage chứa JSON hỏng, thiếu trường hoặc sai version. | Không crash; khởi tạo lịch sử rỗng, giữ raw value trong memory/log development và báo UI lịch sử đã reset; không âm thầm coi dữ liệu hỏng là hợp lệ. |  |  |
| TC-20 | Gửi kết quả không hợp lệ, timestamp sai, streak âm hoặc signId không tồn tại. | Báo validation error; không ghi storage và không làm thay đổi dữ liệu hợp lệ trước đó. |  |  |
| TC-21 | Truyền entry hợp lệ vào core rule; lưu lại bản sao đầu vào trước khi gọi. | Đầu vào không bị mutate; kết quả là object mới. |  |  |
| TC-22 | Qua UI, A trả lời sai, đóng/mở lại, mở danh sách ôn; lặp với B. | UI → adapter → core rule → LocalStorage hoạt động; mỗi người thấy lịch sử và danh sách của mình. Chỉ dùng fixture kỹ thuật hoặc nội dung được duyệt theo chính sách của dự án. |  |  |

## Điểm cần thống nhất trước khi triển khai

1. Công thức priority và khoảng giãn lịch demo; bổ sung giá trị chính xác vào test khi nhóm chốt.
2. Cách xác định một entry `nextReviewAt=null` vẫn cần ôn; thứ tự khi due date bằng nhau hoặc null. Không suy ra hành vi chưa có trong hợp đồng.
3. Cách xử lý version cũ: hợp đồng yêu cầu phục hồi khi version sai nhưng chưa định nghĩa migration; chỉ viết kỳ vọng migration sau khi có policy cụ thể.
4. Mỗi lần chạy ghi mã case, môi trường, kết quả thực tế, PASS/FAIL, bằng chứng và lỗi. Khi chưa chạy hoặc chưa có tính năng, giữ NOT YET TESTED; không đánh PASS dựa trên tài liệu này.
