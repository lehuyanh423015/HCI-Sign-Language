# TASK-0058 — Cộng XP khi hoàn thành lượt ôn tập

- Ngày 16/12/2026, Asia/Saigon
- Nhánh `codex/task-0058-review-xp`, base `eced7ab`
- Phạm vi gồm ghi nhận XP cho lượt ôn hoàn thành và hiển thị phần thưởng ở màn kết quả.
- Trạng thái PASS cho kiểm thử tự động và luồng trình duyệt bằng tài khoản thử.

## Tóm tắt

Trước đây, câu trả lời trong phần ôn tập được lưu vào lịch sử nhưng không tạo lượt hoàn thành để tính XP. Bản này cộng 20 XP cho lượt ôn đầu tiên hoàn thành trong ngày, tính khi câu cuối được máy chủ xác nhận đã lưu. Cả lượt đúng 0 câu vẫn đủ điều kiện nếu người học đã gửi hết câu trả lời. Điểm ôn tập và điểm Luyện cùng Linh được ghi nhận riêng.

## Trạng thái ban đầu và môi trường

- Nhánh `codex/task-0057-review-question-list` ở `eced7ab`. Remote `origin` là `lehuyanh423015/HCI-Sign-Language`.
- `docs/reports/TASK-0016-thao-sign-metadata.md` là tài liệu ngoài Git của người dùng.
- Windows, Node 24.24.0, npm 10.9.8, Vite 8.3.8, Playwright và Edge. Web phát triển ở cổng 5176.

## Thay đổi và tệp

- `apps/web/src/features/anime/progress.ts` hỗ trợ lượt hoàn thành loại `review` trong kho XP trên thiết bị. Khóa theo tài khoản, loại hoạt động và ngày địa phương ngăn cộng lặp cho cùng loại hoạt động trong ngày.
- `apps/web/src/features/quiz/RecognitionQuestions.tsx` ghi lượt ôn sau khi câu cuối được lưu thành công. Màn kết quả hiển thị điểm vừa nhận hoặc cho biết đã nhận điểm ôn hôm đó.
- `apps/web/tests/anime-progress.test.ts` kiểm tra tổng XP khi có cả lượt ôn và lượt Luyện cùng Linh trong một ngày.

## Lệnh và bằng chứng

```text
git switch -c codex/task-0058-review-xp
git diff --check
$env:TZ='Asia/Ho_Chi_Minh'; npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Chạy kiểm thử bằng `node --input-type=module`, Vite preview, Playwright và Edge với SQLite `:memory:`. Tài khoản thử có sẵn 20 XP từ một lượt Luyện cùng Linh. Gửi đủ hai câu ôn sai, mở màn kết quả, tải lại Tiến độ, làm lại cùng ngày và chuyển sang ngày kế tiếp.

| Kiểm tra | Bằng chứng | Trạng thái |
|---|---|---|
| API và adaptive | 30 kiểm thử Node | PASS |
| XP và giao diện web | 30 kiểm thử Vitest | PASS |
| Cộng điểm sau câu cuối | Trước câu cuối tổng là 20 XP. Hoàn thành lượt đúng 0/2 hiện +20 XP và tổng thành 40 XP. | PASS |
| Giới hạn theo ngày và lưu khi tải lại | Ôn lại cùng ngày giữ 40 XP. Lượt đầu ngày kế tiếp nâng tổng lên 60 XP. Tải lại vẫn giữ số điểm. | PASS |
| Lint và build | Mã thoát 0. Vite báo kích thước gói. | PASS |
| Số điểm trên tài khoản thật | Chờ chủ tài khoản kiểm tra. | NOT YET TESTED |

## Giới hạn và blocker

Điểm XP được lưu trong trình duyệt theo tài khoản, cùng cơ chế với XP bài học và luyện tập. Lượt ôn trước bản này không có mốc hoàn thành phiên để tính thưởng hồi tố. Không có blocker kỹ thuật.

## Thông tin Git

Thay đổi cục bộ dựa trên `eced7ab`. Báo cáo được ghi trước commit, mã commit thực tế được ghi khi bàn giao.

## Nghiệm thu thủ công

- [ ] Ghi nhận XP hiện tại, hoàn thành lượt ôn đầu tiên trong ngày và đối chiếu mức tăng 20 XP ở trang Tiến độ.
- [ ] Tải lại trang Tiến độ để kiểm tra điểm còn lưu.
- [ ] Nếu vẫn có câu cần ôn, hoàn thành thêm một lượt trong ngày và đối chiếu tổng XP.

## Bước tiếp theo

Chủ tài khoản kiểm tra một lượt ôn trên web cục bộ.
