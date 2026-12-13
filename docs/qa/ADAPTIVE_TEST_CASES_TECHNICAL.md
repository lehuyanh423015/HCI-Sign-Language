# Test case cho Rule-Based Adaptive Learning

- Người phụ trách: Đỗ Phương Thảo; phạm vi: bốn luật AD-01–AD-04 và lưu lịch sử liên quan.
- Cơ sở: `docs/contracts/adaptive-contract.md`. Tài liệu bao gồm kế hoạch và kết quả từng ca đã thực hiện. Đợt kiểm tra ngày 13/12/2026: kết quả logic được ghi theo từng mã và có thể chạy lại bằng `node --test tools/tests/adaptive-cases.test.mjs`. Các ca còn thiếu bước được ghi rõ; không xem kết quả core là kết quả kiểm thử UI.
- Mục tiêu: kiểm tra lịch sử trả lời, ưu tiên ôn, lịch ôn và tách biệt dữ liệu giữa hai người học. Quy tắc là demo, chưa chứng minh hiệu quả sư phạm.

## Điều kiện chung

- Các mã S001–S006 tồn tại; đây là ID kiểm thử, không khẳng định nội dung ký hiệu đã được duyệt.
- Dùng hai hồ sơ demo `demo-a`, `demo-b` cho các ca core/demo; riêng ca tài khoản cần hai tài khoản thử A và B với `userId` do máy chủ cấp. Đây chỉ là ví dụ: tính năng hỗ trợ nhiều người học. Dữ liệu kiểm thử không chứa thông tin cá nhân.
- Dùng thời gian cố định `T = 2026-12-10T10:00:00+07:00`. Trước T một giờ là `09:00`, sau T một giờ là `11:00`, cùng ngày và múi giờ.
- Trừ khi ca kiểm thử nêu khác, lịch sử trống, dữ liệu hợp lệ và sign được chỉ định là S001. Kiểm tra các trường `userId`, `signId`, `correctStreak`, `wrongStreak`, `priority`, `lastResult`, `lastReviewedAt`, `nextReviewAt`.
- Luôn truyền `now` cố định vào hàm; không dựa vào đồng hồ thực. `priority` càng lớn càng được ưu tiên. Theo policy demo hiện tại, sau 2/3/4 lần ôn đúng liên tiếp, hẹn ôn sau 1/3/7 ngày; từ lần thứ tư giữ 7 ngày. Policy cần nhóm xem xét, không khẳng định hiệu quả sư phạm.

## AD-01 — Đưa ký hiệu trả lời sai vào ôn tập

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-01 | `demo-a` chưa có S001; trả lời sai tại T. | Tạo một entry cho `demo-a`/S001; `wrongStreak=1`, `correctStreak=0`, `lastResult=wrong`, `lastReviewedAt=T`, `nextReviewAt=T`; S001 có thể được chọn ôn ngay. | Tạo entry, chuỗi sai 1, ngày ôn ngay; có trong danh sách ôn. | ĐẠT (CORE) |
| TC-02 | S001 của `demo-a` có `wrongStreak=1`, `correctStreak=0`; trả lời sai tại T. | Cập nhật entry hiện có, không tạo bản sao; `wrongStreak=2`, `correctStreak=0`, `lastResult=wrong`, `lastReviewedAt=T`, `nextReviewAt=T`. | Hàm trả entry sai lần 2 và đúng thời điểm; chưa kiểm tra cập nhật không trùng qua UI/storage. | MỘT PHẦN |
| TC-03 | S001 của `demo-a` có `correctStreak=1`, `wrongStreak=0`; trả lời sai tại T. | `correctStreak=0`, `wrongStreak=1`, `lastResult=wrong`, `nextReviewAt=T`; việc sai làm ngắt chuỗi đúng. | Sai sau chuỗi đúng: chuỗi đúng về 0, sai là 1, đến hạn ngay. | ĐẠT (CORE) |

## AD-02 — Tăng ưu tiên khi sai liên tiếp

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-04 | `demo-a`: S001 sai một lần, S002 sai hai lần; cả hai đến hạn tại T; tạo danh sách ôn tại T. | `priority(S002) > priority(S001)`; S002 đứng trước S001; cả hai priority không âm. | S002 ưu tiên 2 đứng trước S001 ưu tiên 1. | ĐẠT (CORE) |
| TC-05 | `demo-a`: S001 đã sai một lần và đến hạn; ghi nhận sai lần hai rồi tính lại danh sách tại T. | `wrongStreak` tăng lên 2; ưu tiên của S001 cao hơn ưu tiên của chính nó ở trạng thái sai một lần; priority không âm. | Chuỗi sai và mức ưu tiên tăng từ 1 lên 2. | ĐẠT (CORE) |
| TC-06 | Tạo các candidate hợp lệ với chuỗi sai và đúng khác nhau, gồm trường hợp sau khi đã giảm ưu tiên. | Mọi giá trị priority đều lớn hơn hoặc bằng 0; không tự quy định điểm số cụ thể. | Các trạng thái sai và ôn đúng đã thử có ưu tiên không âm. | ĐẠT (CORE) |

## AD-03 — Giãn lịch khi đúng liên tiếp trong phiên ôn

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-07 | `demo-a` ôn S001 đang có `wrongStreak=2`, `correctStreak=0`, đến hạn tại T; trả lời đúng một lần. | `correctStreak=1`, `wrongStreak=0`, `lastResult=correct`; giữ nguyên priority trước đó và `nextReviewAt=T` vì chưa đủ hai lần ôn đúng. | Ôn đúng lần 1: chuỗi đúng 1, sai 0, ưu tiên giữ 2, ôn ngay. | ĐẠT (CORE) |
| TC-08 | Tiếp TC-07: trả lời đúng lần thứ hai liên tiếp trong phiên ôn tại thời gian T2. | `correctStreak=2`, `wrongStreak=0`, `priority=0`; `nextReviewAt=T2+1 ngày` theo policy demo. | Ôn đúng lần 2: chuỗi đúng 2, ưu tiên 0, hẹn sau 1 ngày. | ĐẠT (CORE) |
| TC-09 | Trong phiên ôn, chuỗi trả lời là đúng → sai → đúng. | Khi sai, `correctStreak` về 0 theo AD-01; sau câu đúng cuối chuỗi đúng mới là 1, không áp dụng điều kiện hai câu đúng liên tiếp. | Đúng → sai → đúng: sai xóa chuỗi đúng, lần cuối đúng là 1. | ĐẠT (CORE) |
| TC-10 | Dùng core rule ghi nhận lần lượt các lần ôn đúng liên tiếp thứ 2, 3 và 4 tại T; so sánh thời điểm hẹn sau mỗi lần. | `nextReviewAt` lần lượt là T+1, T+3 và T+7 ngày; từ lần đúng thứ 4 trở đi giữ T+7 ngày. So sánh thời điểm thực với ISO có múi giờ. | Core trả lần lượt 1, 3, 7, 7 ngày với thời gian cố định. | ĐẠT (CORE) |

## AD-04 — Lập danh sách ôn theo người và thời điểm

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-11 | `demo-a`: S001 đến hạn 09:00, S002 đến hạn đúng T, S003 đến hạn 11:00; lập danh sách tại T. | Có S001 và S002, kể cả biên `nextReviewAt == T`; không có S003. | Chọn S001 và S002, loại S003 chưa đến hạn. | ĐẠT (CORE) |
| TC-12 | S001 của `demo-a` có `nextReviewAt=null`, `priority=1`; S002 có `priority=1` và đến hạn tại T. Lập danh sách tại T. | Có S001 trong danh sách vì priority lớn hơn 0; mục chưa có ngày đứng trước mục có ngày khi cùng priority. | Mục ngày null cần ôn xếp trước mục có ngày khi cùng ưu tiên. | ĐẠT (CORE) |
| TC-13 | `demo-a`: S001 priority cao hơn S002; cả hai đến hạn, S001 đến hạn muộn hơn S002. | S001 đứng trước S002 vì priority là tiêu chí sắp xếp đầu tiên. | Mục ưu tiên cao xếp trước dù đến hạn muộn hơn. | ĐẠT (CORE) |
| TC-14 | `demo-a`: S001 và S002 cùng priority; S001 đến hạn 09:00, S002 đến hạn T. | S001 đứng trước S002 vì đến hạn sớm hơn khi cùng priority. | Cùng ưu tiên: mục đến hạn sớm hơn đứng trước. | ĐẠT (CORE) |
| TC-15 | S001 của `demo-a` đã đến hạn; S002 của `demo-b` cũng đến hạn. Lần lượt tạo danh sách cho từng người tại T. | Danh sách `demo-a` chỉ chứa S001 của A; danh sách `demo-b` chỉ chứa S002 của B; không lẫn dữ liệu. | Danh sách core của từng userId chỉ chứa mục tương ứng. | ĐẠT (CORE) |
| TC-16 | Cùng S001: `demo-a` sai hai lần; `demo-b` chỉ sai một lần. Lưu và tải lại từng người, sau đó lập hai danh sách. | Mỗi người giữ streak và priority tính từ lịch sử riêng; việc cập nhật A không đổi dữ liệu B, kể cả sau tải lại. | Chưa thử toàn bộ chuỗi lưu và tải riêng hai hồ sơ theo ca này. | CHƯA KIỂM TRA |
| TC-17 | `demo-a`: entry đến hạn `2026-12-10T03:00:00Z`; gọi với T `2026-12-10T10:00:00+07:00`. | Entry được chọn vì hai timestamp là cùng thời điểm; so sánh theo thời điểm thực, không so chuỗi văn bản đơn thuần. | Hai timestamp khác múi giờ cùng thời điểm được chọn đúng. | ĐẠT (CORE) |

## Dữ liệu và lưu trữ liên quan

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-18 | Lưu entry của A; tải lại adapter với cùng userId. | Dữ liệu được khôi phục đúng từ namespace `hci-vsl:adaptive:v1:demo-a`, envelope có `version`, `updatedAt` và `entries`. | Chưa kiểm tra adapter demo và khôi phục LocalStorage theo ca này. | CHƯA KIỂM TRA |
| TC-19 | Storage chứa JSON hỏng, thiếu trường hoặc sai version. | Không crash; khởi tạo lịch sử rỗng, giữ raw value trong memory/log development và báo UI lịch sử đã reset; không âm thầm coi dữ liệu hỏng là hợp lệ. | Chưa kiểm tra đầy đủ UI, lưu raw và thông báo dữ liệu hỏng. | CHƯA KIỂM TRA |
| TC-20 | Gửi kết quả không hợp lệ, timestamp sai, streak âm hoặc signId không tồn tại. | Báo validation error; không ghi storage và không làm thay đổi dữ liệu hợp lệ trước đó. | Chưa kiểm tra đầy đủ bốn loại dữ liệu sai và không ghi đè. | CHƯA KIỂM TRA |
| TC-21 | Truyền entry hợp lệ vào core rule; lưu lại bản sao đầu vào trước khi gọi. | Đầu vào không bị mutate; kết quả là object mới. | Đầu vào giữ nguyên; trả object mới. | ĐẠT (CORE) |
| TC-22 | Qua UI, A trả lời sai, đóng/mở lại, mở danh sách ôn; lặp với B. | UI → adapter → core rule → LocalStorage hoạt động; mỗi người thấy lịch sử và danh sách của mình. Chỉ dùng fixture kỹ thuật hoặc nội dung được duyệt theo chính sách của dự án. | Công cụ trình duyệt lỗi khởi chạy, chưa thực hiện luồng UI. | CHƯA KIỂM TRA |

## Các ca bổ sung cho phiên bản có tài khoản

| Mã | Dữ liệu ban đầu và thao tác | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC-23 | Hai tài khoản thử A và B có cùng S001; A sai hai lần, B sai một lần. Đăng xuất và đăng nhập lại từng tài khoản. | Mỗi tài khoản chỉ thấy tiến độ của mình; A có `wrongStreak=2`, B có `wrongStreak=1`. Lịch sử đã lưu thành công được máy chủ trả về sau đăng nhập. | Chưa thực hiện toàn bộ luồng UI với học liệu đã duyệt và hai tài khoản. | CHƯA KIỂM TRA |
| TC-24 | Mục đang có `wrongStreak=2`, `priority=2`; trả lời đúng một lần trong phiên ôn. | `wrongStreak=0`, `correctStreak=1`, priority vẫn là 2; chưa lùi lịch một ngày. | Ôn đúng một lần: wrongStreak 0, correctStreak 1, priority 2. | ĐẠT (CORE) |
| TC-25 | Lịch sử cũ chưa có trường `priority`, có `wrongStreak=2`; tạo danh sách và ôn đúng một lần. | Danh sách dùng giá trị ưu tiên ban đầu là 2; sau khi ôn đúng một lần `wrongStreak=0` và priority vẫn là 2. | Entry cũ không có priority dùng wrongStreak=2, giữ ưu tiên sau một lần đúng. | ĐẠT (CORE) |
| TC-26 | S001 đúng khi học thường, chưa từng sai, `nextReviewAt=null`, `priority=0`; tạo danh sách ôn. | Không đưa S001 vào danh sách ôn chỉ vì ngày ôn đang để trống. | Đúng lần đầu ngoài phiên ôn: ngày ôn null và không được đưa vào danh sách. | ĐẠT (CORE) |

## Cách ghi kết quả và các điểm cần theo dõi

1. Đợt 13/12/2026 chạy core với Node 24.24.0, thời gian test cố định. “ĐẠT (CORE)” chỉ áp dụng cho phạm vi hàm được chạy; không đồng nghĩa luồng UI đạt. Các ca chưa đủ bước giữ trạng thái một phần hoặc chưa kiểm tra.
2. TC-19 và TC-20 mô tả yêu cầu kiểm tra lỗi theo hợp đồng, không giả định bản hiện tại đã đáp ứng đầy đủ. Cần ghi rõ lớp kiểm tra (UI, API, core hoặc storage) khi chạy và báo lỗi nếu kết quả khác kỳ vọng.
3. TC-18 và TC-22 dùng hồ sơ demo; TC-23 kiểm tra tài khoản thật qua máy chủ SQLite, có bản sao LocalStorage theo tài khoản. Không coi hai luồng lưu là một.
4. Khoảng ngày và công thức priority ở đây phản ánh policy demo đã triển khai; nhóm cần xác nhận trước khi dùng làm tiêu chí chính thức. Migration version cũ chưa có policy cụ thể.
