# TASK-0038 — Chạy test Adaptive Learning

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/adaptive-test-cases / 25f1b1e.
- Phạm vi: chạy test kỹ thuật theo mã TC; ghi kết quả, nêu rõ ca UI và tích hợp chưa chạy.
- Tổng thể: PARTIAL — các phép thử core chạy thành công, chưa hoàn tất test giao diện và một số trường hợp dữ liệu.

## Executive summary

Đã chạy 20 kiểm tra logic theo mã: 19 ca thỏa kỳ vọng trong phạm vi core, TC-02 mới đạt một phần vì chưa kiểm tra cập nhật không tạo trùng qua UI/storage. Sáu ca kỹ thuật chưa được thực hiện đầy đủ. Công cụ trình duyệt gặp lỗi `trusted Node process exited unexpectedly`; toàn bộ 10 ca UI được ghi chưa kiểm tra, không suy diễn từ kết quả core.

## Initial repository status

Nhánh feat/adaptive-test-cases tại 25f1b1e; tệp chưa theo dõi docs/reports/TASK-0016-thao-sign-metadata.md được giữ nguyên. Remote origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows; Node 24.24.0, React 19.3.1, Vite 8.3.8. Test core dùng thời điểm cố định 2026-12-10T03:00:00Z. Backend test dùng SQLite trong bộ nhớ. Không thay đổi binary 3D.

## Implemented changes

- Tạo tools/tests/adaptive-cases.test.mjs, chạy riêng từng mã để tái lập kết quả core.
- Ghi kết quả và mức độ hoàn tất vào 26 ca kỹ thuật.
- Đánh dấu 10 ca web chưa kiểm tra do công cụ trình duyệt không khởi chạy; ca tài khoản thật cần thêm học liệu được duyệt và tài khoản thử.

## Created and modified files

- tools/tests/adaptive-cases.test.mjs
- docs/qa/ADAPTIVE_TEST_CASES.md
- docs/qa/ADAPTIVE_TEST_CASES_TECHNICAL.md
- docs/reports/TASK-0038-adaptive-test-run.md

## Commands actually executed

```text
node --test tools/tests/adaptive-cases.test.mjs
npm run test --workspace @hci-sign/web
node --test tools/tests/accounts.test.mjs
git diff --check
```

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| 20 kiểm tra core theo mã | adaptive-cases.test.mjs, 20 phép thử thành công | PASS |
| TC-02 đầy đủ cả cập nhật không trùng | Hàm core đạt, UI/storage chưa chạy | PARTIAL |
| TC-16, 18–20, 22–23 | Chưa chạy đủ bước theo yêu cầu từng ca | NOT YET TESTED |
| Test web tự động có sẵn | 5 tệp, 19 phép thử | PASS |
| API tài khoản | accounts.test.mjs, SQLite trong bộ nhớ | PASS |
| 10 ca giao diện | Công cụ trình duyệt khởi chạy thất bại | NOT YET TESTED |

## Evidence and generated artifacts

Kết quả cụ thể nằm trong hai bảng docs/qa và mã test tools/tests/adaptive-cases.test.mjs. Không có ảnh hoặc video UI.

## Known issues and limitations

Kết quả core không chứng minh các bước trên giao diện. TC-19/20 và các trường hợp lưu trữ chưa được kiểm tra toàn bộ. Test API trong bộ nhớ không chứng minh dữ liệu giữ lại sau khi khởi động lại máy chủ. Các khoảng ôn 1/3/7 ngày chỉ là policy demo.

## Git branch and commit information

Report được ghi trước commit; hash cuối trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Công cụ điều khiển trình duyệt không khởi chạy; học liệu được duyệt và tài khoản thử cần thiết cho ba ca tài khoản thật.

## Owner manual acceptance checklist

- [ ] Chạy 7 ca demo trên trình duyệt và ghi kết quả thực tế.
- [ ] Sau khi có học liệu được duyệt, chạy ba ca tài khoản thật.
- [ ] Kiểm tra các ca dữ liệu còn lại, cập nhật trạng thái theo bằng chứng.

## Next recommended tasks

Khắc phục/đổi môi trường kiểm thử UI và tiếp tục các ca chưa hoàn thành.
