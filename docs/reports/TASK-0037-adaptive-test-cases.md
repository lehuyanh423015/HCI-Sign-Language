# TASK-0037 — Bộ test case Adaptive Learning

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/adaptive-test-cases / eab7024.
- Phạm vi: cập nhật tài liệu ca kiểm thử cho bốn luật AD-01–AD-04 và lưu lịch sử liên quan; không sửa chức năng, không thực hiện nghiệm thu UI.
- Tổng thể: PARTIAL — thiết kế tài liệu hoàn thành; chưa ghi kết quả chạy từng ca.

## Executive summary

Đưa bộ 22 ca từ nhánh feat/thao-adaptive-test-cases về phiên bản main hiện tại, cập nhật policy demo và bổ sung bốn ca về tài khoản, priority và dữ liệu cũ. Hai cột kết quả thực tế và trạng thái để trống theo yêu cầu.

## Initial repository status

main ở eab7024, origin github.com/lehuyanh423015/HCI-Sign-Language. Tệp chưa theo dõi docs/reports/TASK-0016-thao-sign-metadata.md được giữ nguyên.

## Environment and dependencies

Windows, Python 3.14 dùng để kiểm tra định dạng tài liệu. Không thay đổi mã hoặc các tệp 3D.

## Implemented changes

Bảng mô tả 26 ca, tách demo khỏi tài khoản thật, làm rõ streak, priority, khoảng giãn 1/3/7 ngày, timezone, lưu trữ và dữ liệu cũ. TC-19/20 là yêu cầu theo hợp đồng, chưa khẳng định code hiện tại đáp ứng đầy đủ.

## Created and modified files

- docs/qa/ADAPTIVE_TEST_CASES.md
- docs/reports/TASK-0037-adaptive-test-cases.md

## Commands actually executed

```text
git status --short --branch
git show feat/thao-adaptive-test-cases:docs/qa/ADAPTIVE_TEST_CASES.md
git switch -c feat/adaptive-test-cases
python -   # kiểm tra mã TC liên tục, 6 bảng, cột kết quả và trạng thái trống
git diff --check
```

Lần kiểm tra cấu trúc đầu gặp UnicodeEncodeError khi in thông báo tiếng Việt trên console Windows; chạy lại với thông báo ASCII thành công.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| 26 mã TC liên tục, sáu bảng, hai cột trống | Python kiểm tra Markdown | PASS |
| Chạy và ghi kết quả 26 ca | Chưa thực hiện trong task tài liệu | NOT YET TESTED |
| Nghiệm thu trực tiếp trên web | Chờ học liệu, câu hỏi đã duyệt | NOT YET TESTED |

## Evidence and generated artifacts

Tài liệu docs/qa/ADAPTIVE_TEST_CASES.md. Không tạo báo cáo kết quả thực thi riêng.

## Known issues and limitations

Policy giãn lịch và priority là demo, cần nhóm xác nhận. Một số yêu cầu validation và xử lý storage có thể chưa được triển khai đủ; phải chạy kiểm thử trước khi kết luận. Tài khoản thử chỉ mang tính ví dụ, tính năng hỗ trợ nhiều tài khoản.

## Git branch and commit information

Report viết trước commit; hash cuối ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Một số ca UI yêu cầu học liệu và câu hỏi được duyệt; có thể dùng demo kỹ thuật cho ca demo.

## Owner manual acceptance checklist

- [ ] Xem lại 26 ca và tiêu chí mong đợi với nhóm.
- [ ] Khi chạy, điền kết quả thực tế, trạng thái và bằng chứng vào hai cột.
- [ ] Đối chiếu các lỗi tìm được với TC tương ứng.

## Next recommended tasks

Thực hiện các ca phù hợp, ghi kết quả thực tế; tiếp tục xây dựng câu hỏi khi có nội dung được kiểm chứng.
