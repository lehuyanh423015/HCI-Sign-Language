# Hợp đồng adaptive learning

Đây là rule-based demonstration, **không phải tuyên bố sư phạm đã được kiểm chứng**. Owner: Do Phuong Thao; consumer chính: frontend của Doan Khanh Nhat.

## Kiểu dữ liệu tối thiểu

```ts
type AnswerResult = 'correct' | 'wrong';

interface ReviewHistoryEntry {
  userId: string;
  signId: string;
  correctStreak: number;
  wrongStreak: number; // số câu sai liên tiếp, về 0 ngay khi trả lời đúng
  priority?: number; // mức ưu tiên chưa giảm; entry cũ có thể chưa có trường này
  lastResult: AnswerResult | null;
  lastReviewedAt: string | null; // ISO 8601
  nextReviewAt: string | null;   // ISO 8601
}

interface ReviewCandidate extends ReviewHistoryEntry {
  priority: number; // số lớn được xếp trước
  due: boolean;
}
```

## Rules

- **AD-01:** một câu sai tạo/cập nhật entry, đặt `wrongStreak = previous wrongStreak + 1`, `correctStreak = 0`, đưa sign vào review và đặt `nextReviewAt` đến hạn ngay.
- **AD-02:** priority bằng mức sai liên tiếp cao nhất chưa được xóa, tối thiểu 0. Sai liên tiếp làm tăng priority; trả lời đúng đặt `wrongStreak` về 0 nhưng giữ priority cho tới khi đạt AD-03. Entry cũ chưa có priority dùng `wrongStreak` làm giá trị ban đầu.
- **AD-03:** với câu trả lời trong review, hai câu đúng liên tiếp đặt `wrongStreak = 0`, giảm priority và dời `nextReviewAt` xa hơn. Khoảng ngày demo sau hai, ba và bốn lần ôn đúng liên tiếp lần lượt là 1, 3 và 7 ngày; từ lần thứ tư giữ 7 ngày. Đây không phải khuyến nghị sư phạm.
- **AD-04:** đầu session, chọn entry cùng `userId` có `nextReviewAt <= now`, cộng entry chưa có due date cần review; sắp theo priority giảm dần rồi due date tăng dần theo thời điểm thực; nếu vẫn bằng nhau thì theo signId. Entry chưa có due date cần review khi priority lớn hơn 0 hoặc kết quả gần nhất là sai; chúng đứng trước entry có ngày khi cùng priority. Hàm nhận `now` từ caller để test deterministic.

## API pure functions đề xuất

```ts
applyAnswer(entry, result, now, policy): ReviewHistoryEntry
buildReviewList(history, userId, now): ReviewCandidate[]
parseStoredHistory(raw): { history: ReviewHistoryEntry[]; recovered: boolean }
```

Câu trả lời đúng ngoài phiên ôn không xóa priority hoặc thay đổi lịch ôn đang có; ký hiệu chưa từng sai và chưa được đưa vào ôn không tự có lịch ôn. Không đọc LocalStorage bên trong core rules. Adapter frontend mới chịu trách nhiệm persistence.

## LocalStorage

- Namespace: `hci-vsl:adaptive:v1:<userId>`.
- Envelope: `{ "version": 1, "updatedAt": "<ISO>", "entries": [...] }`.
- Demo profile tách bằng stable `userId` do UI chọn, ví dụ `demo-a`; không có authentication.
- JSON thiếu/sai type/version: không crash. Backup raw value trong memory/log development, khởi tạo mảng rỗng và báo UI rằng lịch sử đã được reset. Không silently coi dữ liệu hỏng là hợp lệ.
- Không trộn history giữa profile. Không lưu dữ liệu nhạy cảm.

## Input/output và lỗi

Input phải có sign ID tồn tại trong metadata; streak là integer không âm; timestamp ISO. Core function trả object mới, không mutate input. Unknown sign, timestamp sai hoặc result ngoài enum là validation error và không ghi storage.

## Kiểm thử

Table-driven unit tests cho từng rule, chuyển tiếp streak, boundary `nextReviewAt == now`, sorting, user separation, corrupted JSON, migration version và timezone. Thêm integration test UI → adapter → pure function → LocalStorage. Educational effectiveness cần nghiên cứu riêng và nằm ngoài unit test.
