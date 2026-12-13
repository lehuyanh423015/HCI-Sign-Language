# TASK-0039 — Kiểm thử Adaptive trên web

- Ngày/múi giờ: 13/12/2026, Asia/Saigon.
- Nhánh/base: feat/adaptive-test-cases / 061a895.
- Phạm vi: chạy 10 ca TC-W01–W10 trên web khi đủ điều kiện; ghi kết quả theo từng ca.
- Tổng thể: PARTIAL — 7 ca mô phỏng đã chạy thành công; 3 ca tài khoản thật chưa thực hiện.

## Executive summary

Dùng Playwright và Microsoft Edge headless với browser context mới để chạy đúng luồng UI cho các ca TC-W01–W07. Cả bảy ca trả PASS trong lần chạy cuối. Danh mục được xuất bản của máy chủ thử nghiệm trả `signs: []`, `quizzes: []`; TC-W08–W10 cần học liệu đã duyệt và hai tài khoản thử, nên chưa thực hiện.

## Initial repository status

Nhánh feat/adaptive-test-cases tại 061a895, tệp chưa theo dõi docs/reports/TASK-0016-thao-sign-metadata.md được giữ nguyên. Origin github.com/lehuyanh423015/HCI-Sign-Language.

## Environment and dependencies

Windows, Node 24.24.0, Vite 8.3.8, Microsoft Edge headless và Playwright bundled. Web local tại 127.0.0.1:5176. Browser context mới và không đụng dữ liệu hồ sơ trình duyệt người dùng.

## Implemented changes

- Ghi trạng thái thực tế từng ca vào docs/qa/ADAPTIVE_TEST_CASES.md.
- Lưu kịch bản tools/tests/adaptive-web.browser.cjs; cần thiết lập TASK_PLAYWRIGHT_PATH và TASK_BROWSER_PATH, tùy chọn TASK_WEB_BASE.
- Không thay đổi hoặc phê duyệt học liệu.

## Created and modified files

- docs/qa/ADAPTIVE_TEST_CASES.md
- tools/tests/adaptive-web.browser.cjs
- docs/reports/TASK-0039-adaptive-web-test.md

## Commands actually executed

```text
node ../../node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5176 --strictPort
Invoke-WebRequest http://127.0.0.1:5176/api/catalog
node <temporary adaptive_ui_test.cjs>  # chạy Playwright/Edge, thời điểm thực
```

Khởi chạy bằng npm ban đầu và một đường dẫn Vite sai đã thất bại, sau đó khởi chạy đúng. Công cụ CUA không khởi chạy do CreateProcessWithLogonW failed: 1920; chuyển sang Playwright với Edge. Hai lần thử script ban đầu kiểm tra quá sớm khi trang đang chuyển; thêm bước chờ heading thực sự xuất hiện và chạy lại từ browser context mới. Lần cuối bảy ca PASS. Đây là lỗi đồng bộ script, không kết luận đó là lỗi sản phẩm.

## Test matrix

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| TC-W01–W07 | Lần chạy Playwright cuối: 7 PASS | PASS |
| TC-W08–W10 | Danh mục máy chủ thử nghiệm trống, chưa có học liệu được duyệt để chạy | NOT YET TESTED |
| Đánh giá người dùng thật | Không thuộc lượt chạy tự động | NOT YET TESTED |
| Toàn bộ test kỹ thuật 26 ca | Theo báo cáo TASK-0038: có các ca còn một phần/chưa kiểm tra | PARTIAL |

## Evidence and generated artifacts

Kết quả từng ca trong docs/qa/ADAPTIVE_TEST_CASES.md; script trong tools/tests/adaptive-web.browser.cjs. Không có ảnh/video đính kèm. Lượt chạy cuối: TC-W01 PASS, TC-W02 PASS, TC-W03 PASS, TC-W04 PASS, TC-W05 PASS, TC-W06 PASS, TC-W07 PASS.

## Known issues and limitations

Kết quả áp dụng cho luồng mô phỏng trên một trình duyệt, không khẳng định học liệu thật đã được duyệt hoặc không có lỗi khác. Ba ca tài khoản chưa chạy. Playwright dùng browser context mới nên không đánh giá giữ dữ liệu qua việc đóng toàn bộ cửa sổ ẩn danh. Khoảng lịch là policy demo.

## Git branch and commit information

Report trước commit; hash cuối ghi trong phản hồi. Chưa push hoặc merge.

## Outstanding blockers

Máy chủ kiểm thử chưa xuất bản câu hỏi và ký hiệu đã duyệt; cần hai tài khoản thử kết nối cùng máy chủ để thực hiện TC-W08–W10.

## Owner manual acceptance checklist

- [ ] Khi học liệu được duyệt, chạy TC-W08–W10 và ghi bằng chứng.
- [ ] Đối chiếu chính sách 1/3/7 ngày với nhóm.
- [ ] Chạy các ca kỹ thuật còn thiếu theo TASK-0038.

## Next recommended tasks

Kiểm thử tài khoản thật khi có học liệu đã duyệt và tiếp tục các ca kỹ thuật còn thiếu.
