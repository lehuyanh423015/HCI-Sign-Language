# S003 — Phân tích video tham chiếu cho bản nháp kỹ thuật

- File cục bộ (riêng tư, Git-ignored): `blender/working/signs/S003/references/xin_loi-owner-provided.mp4`
- SHA-256: `D68F5D054EB69FA1E826B0FA95F561250BE3BFC6FD2A9EC39220A25A1FF988B9`
- Video: 6,762667 giây; 2560×1440; 60 fps. Có nhãn hình ảnh “Xin lỗi” và hai lượt biểu diễn khoảng 1,3–3,1 giây và 4,5–6,2 giây.
- URL do chủ dự án chỉ định: `https://www.youtube.com/watch?v=4avGnxaLmb0`. SHA xác nhận đúng file cục bộ đã ghi trong audit, **không** chứng minh clip xuất phát từ đoạn 00:18–00:23 của URL. Việc truy cập trang nguồn trong phiên này không thành công. Biến thể Hà Nội là chỉ định của chủ dự án, chưa được thẩm định ngôn ngữ.

## Quan sát hình ảnh

Người diễn đứng nhìn thẳng, hai tay ban đầu thả thấp trước bụng. Tay ở **bên trái khung hình** (suy ra tay phải của người diễn từ góc nhìn trực diện) nâng ngang ngực, các ngón 2–5 duỗi gần nhau, **lòng bàn tay hướng xuống**. Tay ở **bên phải khung hình** (suy ra tay trái) làm mặt đỡ ngang ngực, các ngón mở và **lòng bàn tay hướng lên**. Bàn tay trên đến gần hoặc chạm nhẹ bàn tay dưới, rồi có một dịch chuyển ngang ngắn trên vùng bàn tay dưới. Tay dưới giữ vị trí tương đối ổn định. Sau đó cả hai tay hạ về vùng bụng. Lượt thứ hai lặp lại hình dạng và đường đi chính, dùng để đối chiếu; không đưa hai lượt thành hai lần lặp trong Action.

| Thời gian clip | Dáng tay | Hướng lòng bàn tay | Vị trí | Khuỷu/cổ tay | Vai trò chuyển động | Mức chắc chắn |
|---|---|---|---|---|---|---|
| 0–1,25 s; 4,0–4,45 s | Hai tay nghỉ, hơi khép tự nhiên | Chưa xác định rõ | Thấp trước bụng | Khuỷu hạ | Tư thế mở đầu | Quan sát rõ |
| 1,4–1,7 s; 4,6–4,9 s | Hai bàn tay mở, ngón 2–5 khá thẳng và gần nhau | Tay trên úp, tay dưới ngửa | Nâng lên trước ngực trên | Hai khuỷu gập, tay trên tiến vào từ trái khung hình | Chuẩn bị | Quan sát rõ hướng tổng thể; độ xòe từng ngón chưa chắc |
| 1,8–2,05 s; 4,9–5,15 s | Hai bàn tay mở | Úp/ngửa đối nhau | Chồng theo chiều cao ở giữa ngực | Cổ tay gần thẳng; khuỷu dưới tương đối cố định | Đến vùng tiếp xúc | Khoảng cách/contact thật bị che khuất ở góc trước |
| 2,05–2,65 s; 5,15–5,85 s | Ngón giữ dạng mở | Úp/ngửa giữ ổn định | Tay trên dịch ngang ngắn trên tay dưới | Khuỷu/vai ít thay đổi | Nét chuyển động chính | Có dịch chuyển nhỏ; biên độ và ma sát/contact không thể đo chính xác từ một góc |
| 2,7–3,3 s; 5,9–6,4 s | Tay thả lỏng | Trở về tư thế nghỉ | Hạ xuống trước bụng | Khuỷu hạ | Kết thúc kỹ thuật | Quan sát rõ |

Không thấy chuyển động đầu/vai lớn có thể gán chắc chắn cho nghĩa. Miệng có cử động như đang nói và nét mặt thay đổi nhẹ, nhưng chức năng ngôn ngữ của chúng **chưa xác minh**; draft giữ đầu, mắt, hàm và sáu morph NMM ở trung tính. Ngón cái của tay dưới bị khuất một phần. Không có căn cứ để yêu cầu kênh adduction độc lập: các ngón nhìn khá sát nhau nhưng góc quay trước không đủ để định lượng độ khép. Dùng hand pose mở với độ gập nhỏ của rig và ghi hạn chế visual để chủ dự án đánh giá.

## Suy luận kỹ thuật và giới hạn rig

- Gán tay trên cho rig `.R`, tay đỡ cho `.L` là suy luận theo hướng bàn tay trong góc trực diện; cần chủ dự án kiểm tra chéo.
- Góc local MPFB được chọn để hai lòng bàn tay đối hướng thật. Probe gập ngón xác nhận dấu pháp tuyến lòng bàn tay của hai phía khác nhau; nhìn riêng vị trí bàn tay sẽ dễ dựng nhầm cả hai tay úp.
- Motion spec hiện hỗ trợ gập ngón nhưng chưa có kênh adduction. Không sửa pipeline chung vì video chưa chứng minh kênh đó là thiết yếu.
- Contact chính xác, vị trí theo chiều sâu và chuyển động nhỏ của từng ngón chỉ có thể ước lượng; bản nháp không được xem là dấu hiệu ngôn ngữ đã duyệt.

## Bổ sung TASK-0013D — rà soát chuyển động lặp

Đã xem lại vùng bàn tay của cả hai lượt với mẫu 30 hình/giây từ clip 60 FPS: lượt 1 khoảng 1,70–2,65 s, lượt 2 khoảng 4,80–6,10 s. **OBSERVED:** hai lòng bàn tay giữ hướng úp/ngửa, vùng tương tác nhỏ trước ngực; có dao động ngang nhỏ lặp trong khi hai tay gần nhau. Chuyển động tay trên dễ thấy hơn tay dưới; khuỷu/vai không có vòng lớn. **UNKNOWN:** số vòng khép kín, chiều quay trên mặt phẳng 3D, biên độ theo chiều sâu và tiếp xúc vật lý; góc quay trước và che khuất không đủ để đo chắc.

**OWNER-DIRECTED:** chủ dự án xác nhận ý định là hai tay cùng xoa theo quỹ đạo tròn/ellipse nhỏ, quay ngược chiều và lặp vài lần. TASK-0013D chọn hai vòng trong một lượt biểu diễn, tay trên lớn hơn tay dưới, mặt phẳng kỹ thuật gần XY thế giới. Đây là diễn giải kỹ thuật để chủ dự án xem, không phải số chu kỳ hay chiều quay được xác minh độc lập từ video. Dáng tay, hướng lòng bàn tay và tư thế nghỉ từ TASK-0013C được giữ. Không thêm NMM; linguistic review vẫn NOT YET TESTED.