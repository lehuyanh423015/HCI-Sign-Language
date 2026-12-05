# TASK-0011 — Bản nháp hoạt ảnh S004–S006 từ video tham chiếu

- Ngày/Timezone: 2026-11-22, Asia/Ho_Chi_Minh; cập nhật S004 0.3.0-draft và 0.4.0-draft ngày 2026-11-28; S005 0.3.0-draft, S004 0.4.1-draft, S006 0.2.1-draft ngày 2026-11-29; S006 0.3.0-draft ngày 2026-11-30
- Branch/base commit: `feat/task-0011-mien-signs-s004-s006` từ `main` tại `b030fcd7d63ee564354ba3d5b20ed479dd2b4b39`
- Scope: dựng bản nháp kỹ thuật cho ba ký hiệu được giao cho Lê Quang Miền trên Master Avatar v1.0.0: S004 "giúp đỡ", S005 "yêu", S006 "ăn"
- Overall status: PARTIAL. Technical pipeline PASS; reference, technical review của 3D Lead và linguistic review chưa thực hiện

## Executive summary

Ba ký hiệu có Action `Snnn_MAIN`, `.blend` làm việc, GLB, ảnh khung hình chính, video góc thẳng và góc nghiêng, cùng evidence JSON. Cả ba qua `validate_sign_animation.py`, xuất GLB qua `export_sign_animation.py`, GLB qua Khronos validator với 0 lỗi và 0 cảnh báo, và phát được bằng `GLTFLoader` của three.js 0.187.

Chuyển động được dựng tự động từ điểm mốc MediaPipe Holistic của video từ điển QIPEDC, bằng script mới `blender/scripts/retarget_landmarks_to_sign.py`, thay cho keyframe tay từ tư thế trống. Ở bản 0.2.0-draft, hình dạng bốn ngón tay được đặt theo mẫu gập ngón, vì MediaPipe đoán thiếu độ gập khi ngón bị che: nắm tay cho S004 và S005, chụm ngón cho S006. Đây là **bản nháp kỹ thuật**, chưa phải Ngôn ngữ Ký hiệu Việt Nam đã xác minh. Trạng thái metadata giữ `REFERENCE_PENDING` vì quyền sử dụng video và việc chọn biến thể chưa được Thảo hoặc người thành thạo xác nhận.

Ngày 2026-11-28, S004 "giúp đỡ" được tinh chỉnh lên **0.3.0-draft**. Đo bản 0.2.0-draft cho thấy nắm tay phải lúc lún sâu vào lòng bàn tay trái tới 11,6 cm, lúc lơ lửng 6,6 cm; lòng bàn tay trái có frame bị lật úp; cổ tay phải giật 58° trong một frame. Bản 0.3.0-draft thêm ràng buộc tiếp xúc hai tay vào script retarget: trong suốt đoạn chạm, nắm tay phải đặt đúng giữa lòng bàn tay trái với khe 2,4–2,5 cm giữa các khớp xương, tức hai lớp da vừa chạm; lòng bàn tay trái ngửa ổn định; ngón cái phải dựng đứng. Số đo trước và sau ở mục Known issues, chi tiết trong `blender/working/signs/S004/evidence/contact-metrics.json`. S005 và S006 giữ nguyên 0.2.0-draft.

Cùng ngày, sau khi xem bản 0.3.0-draft, chủ task nhận xét bàn tay đã ổn nhưng cẳng tay và cổ tay phải trông không tự nhiên. Đo lại cho thấy hướng bàn tay bị ép cố định trong khi khuỷu tay vẫn theo video, nên toàn bộ chênh lệch dồn vào khớp cổ tay: cổ tay phải gập tới 73°, cổ tay trái 62°. Bản **0.4.0-draft** sửa bằng cách: dùng mẫu nắm tay có ngón cái dựng dọc cạnh ngón trỏ để trục bàn tay nằm ngang; chọn lại vị trí khuỷu tay và xoay mỗi bàn tay quanh trục đứng để cẳng tay thẳng hàng với bàn tay; chia độ xoắn cẳng tay ra dọc cẳng tay; giới hạn độ gập cổ tay ở 35°; thả lỏng bàn tay trước và sau ký hiệu; kết thúc đoạn video ở 1,95 giây. Độ gập cổ tay trong đoạn chạm còn tối đa 14° bên phải và 10° bên trái; tư thế khớp với video: hai khuỷu giơ sang hai bên, cẳng tay nằm ngang.

Ngày 2026-11-29, S005 "yêu" được tinh chỉnh lên **0.3.0-draft** với yêu cầu bám sát video gốc. So với điểm mốc video theo thước đo lấy từ tư thế đứng nghỉ của người ký, bản 0.2.0-draft lệch trung bình 7,4 cm ở cổ tay và 7,4 cm ở khuỷu; khuỷu trái lệch tới 13,6 cm, nắm tay còn cách ngực. Bản 0.3.0-draft thêm ràng buộc tay chạm cơ thể: cổ tay và khuỷu bám vị trí trên ảnh video trong cả đoạn ký hiệu, độ sâu lấy từ tiếp xúc để nắm tay áp mặt áo và cẳng tay áp ngực, tay trái vắt phía trước tay phải như video, vai khuỳnh ra trước 20° trong đoạn ôm, đầu theo video với hệ số 1,0. Sai lệch còn trung bình 0,6 cm ở cổ tay và 2,7 cm ở khuỷu; trong đoạn ôm cổ tay lệch dưới 1 cm, khuỷu phải 0,9 cm, khuỷu trái 4,3 cm. Số đo ở mục Known issues 12.

Cũng trong lần này phát hiện mọi GLB của task xuất ra với trọng số mặc định 1 cho cả 6 Morph Target `NMM_`, nên viewer three.js hiện mọi biểu cảm cùng lúc. Script retarget nay luôn đặt khóa 0 cho 6 target, giống cấu trúc của S001; S004 lên 0.4.1-draft và S006 lên 0.2.1-draft chỉ để xuất lại GLB, chuyển động giữ nguyên. Mục Known issues 13.

Ngày 2026-11-30, S006 "ăn" được tinh chỉnh lên **0.3.0-draft**. Bản 0.2.1-draft để đầu ngón chạm môi dưới và cằm, cuối đoạn trượt sang má, ngón chụm còn tách, và lúc đưa lên tay đi sau video tới 10,6 cm. Bản mới: cổ tay và khuỷu bám vị trí ảnh từ lúc tay bắt đầu đưa lên; mẫu chụm chặt hơn và ngón cái hướng tới các đầu ngón; trong đoạn chạm, đầu ngón thật của nhân vật được đặt đúng giữa môi. Cổ tay lệch video trung bình 2,9 cm (bản trước 4,7 cm); đầu ngón cách điểm giữa môi dưới 1 cm. Mục Known issues 14.

## Initial repository status

- Clone mới từ `https://github.com/lehuyanh423015/HCI-Sign-Language.git`, `main` tại `b030fcd`, working tree sạch.
- `blender/master/avatar_master.blend` SHA-256 `DCA77E3D11463C25B783310D057CFD64C38D04A6D89A0F181B27F9CA143C5FEC`, khớp manifest.
- S004–S006 ở trạng thái `REFERENCE_PENDING`, toàn bộ trường reference và production là `null`.
- Nhánh `origin/feat/task-0010-first-sign-animation-pilot` có pipeline pose authoring theo motion spec nhưng chưa merge vào `main`; task này không dựa vào nhánh đó.

## Environment and dependencies

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Blender | 5.2.4 LTS, hash `cd5dc428cce1` | Bản zip chính thức, SHA-256 `bbd78f8931dc940444da4ff2983374930f9f5c092ae0e330588e9760bb9d967c` khớp tệp `.sha256` của blender.org; chạy từ thư mục ngoài repo |
| MPFB | Không cài | Các script dùng trong task không gọi MPFB; rig MPFB đã có sẵn trong Master |
| Node.js | 24.16.0 | `.nvmrc` yêu cầu 24.22.2; `npm ci` và các validator chạy bình thường |
| three.js | 0.187.0 | Từ `node_modules` sau `npm ci` |
| Trích điểm mốc | MediaPipe tasks-vision 1.2.3, HolisticLandmarker, chế độ VIDEO, GPU | Chạy bằng studio của dự án cá nhân `vsl-learn`, ngoài repo này; xem mục Known issues |
| Chrome | Bản cài trên máy, headless, GPU Intel UHD | Dùng cho trích điểm mốc và kiểm tra three.js |

## Implemented changes

1. **`blender/scripts/retarget_landmarks_to_sign.py`** mới. Đọc tệp `vsl-raw-landmarks` v1, chọn một đoạn thời gian, giải góc khớp trong không gian riêng của armature và ghi một Action có slot `OBJECT`:
   - Cánh tay: IK hai đoạn giữ **vị trí cổ tay** so với vai, quy đổi theo chiều dài tay của avatar; hướng gập khuỷu lấy từ video. Gần mặt, vị trí cổ tay được neo theo miệng avatar. Khi ảnh 2D cho thấy đầu ngón chạm miệng, cổ tay được đặt sao cho đầu ngón avatar chạm môi.
   - Cổ tay: khung lòng bàn tay từ cổ tay tới gốc ngón giữa và từ gốc ngón út tới gốc ngón trỏ; một nửa độ xoắn chuyển sang `lowerarm02` để giảm méo da.
   - Ngón: mỗi đốt quay từ hướng nghỉ đo trên rig tới hướng trong điểm mốc bàn tay.
   - Hình dạng tay: tham số `--handshape SIDE:SHAPE[:START:END]` thay hướng của bốn ngón trỏ, giữa, áp út, út bằng mẫu gập ngón trên một khoảng thời gian; hướng lòng bàn tay và ngón cái vẫn theo video. Ba mẫu kỹ thuật: `fist` gập 95/105/70 độ ở ba khớp, `flat` 4/4/2 độ, `bunched` 48/38/22 độ với các ngón kéo song song. Các mẫu này là khối dựng kỹ thuật, chưa phải bộ hình dạng tay VSL đã duyệt.
   - Đầu: từ điểm mốc khuôn mặt, hệ số 0,7. Cột sống và vai giữ nguyên.
   - Khung thiếu được nội suy; làm mượt cửa sổ tam giác bán kính 2.
   - Timeline: frame 1 neutral, 8 frame chuyển vào, đoạn video, rồi trở về neutral qua tư thế nghỉ đầu đoạn để tay không quét qua mặt.
   - Tham số `--depth-scale` và `--hand-depth-scale` nén độ sâu MediaPipe vốn hay bị phóng đại; giá trị dùng cho từng ký hiệu được ghi trong `evidence/retarget.json`.
   - Bảo vệ: kiểm tra Blender 5.2.4, `sign_id` và hash Master của working copy; từ chối ghi đè output hoặc Action đã có; so sánh `inventory()` trước và sau, chỉ cho phép thêm đúng một Action; kiểm tra frame 1 neutral.
2. **`blender/scripts/render_sign_review.py`** mới. Render Workbench góc thẳng và góc nghiêng theo hệ trục của `Human`, ghép bảng khung hình chính bằng numpy, và xuất MP4 H.264 bằng FFmpeg có sẵn trong Blender, không cần `ffmpeg.exe`. Tùy chọn `--focus-bone` đặt camera bám theo một xương để chụp cận bàn tay. Không lưu `.blend`.
3. Ba working copy tạo bằng `create_sign_working_copy.py`, ba `.blend` hoạt ảnh, ba GLB, preview và evidence.
4. `sign.json` của S004–S006: điền tên hiển thị, gloss, nguồn tham chiếu, đường dẫn sản xuất, ghi chú NMM; giữ `REFERENCE_PENDING`, mọi review `NOT YET TESTED`.
5. **Bổ sung cho S004 0.3.0-draft**, trong `retarget_landmarks_to_sign.py`:
   - Lọc khung lỗi `--outlier-deg`, mặc định 35°: với mỗi xương, khung nào lệch quá ngưỡng so với hướng trung vị của 7 khung lân cận thì bị bỏ và nội suy lại. Dùng cho mọi xương; S004 bỏ 3–9 khung ở mỗi xương cổ tay, cẳng tay xoắn và ngón cái. S005 và S006 chưa dựng lại nên chưa qua bộ lọc này.
   - Ràng buộc tiếp xúc `--contact R:L:START:END[:GAP_CM[:LEVEL]]`: trong khoảng thời gian cho trước, hướng bàn tay trái được giữ cố định bằng trung bình của đoạn, nghiêng về ngửa theo hệ số `LEVEL`; hướng bàn tay phải giữ cố định so với tay trái; cánh tay phải giải IK sao cho tâm nắm tay nằm trên tâm lòng bàn tay trái và khớp thấp nhất cách lòng bàn tay `GAP_CM`. Vào và ra ràng buộc trong 0,15 giây. Ngón cái hai tay giữ ở tư thế trung vị của đoạn, vì MediaPipe thường mất ngón cái khi hai tay che nhau.
   - `--contact-thumb-up 0..1`: xoay nắm tay phải để ngón cái hướng lên theo hệ số.
   - Mẫu `flat` dùng cho tay trái S004 để lòng bàn tay phẳng.
   - `retarget.json` ghi thêm `hand_contact` theo từng frame, `outliers_removed`, `outlier_threshold_deg`.
6. **`blender/scripts/measure_hand_contact.py`** mới. Đo theo từng frame khe hở giữa nắm tay phải và lòng bàn tay trái, độ lệch ngang, hướng lòng bàn tay trái, hướng ngón cái phải, độ gập cổ tay so với đường cẳng tay, và tốc độ góc cùng độ thay đổi tốc độ của các xương tay và đầu để tìm chỗ giật. Không sửa `.blend`.
7. **Bổ sung cho S004 0.4.0-draft**, trong `retarget_landmarks_to_sign.py`. Các tùy chọn mới đều tắt theo mặc định; dựng lại S005 và S006 bằng lệnh cũ với `--outlier-deg 0` cho keyframe trùng khớp tuyệt đối với bản đã commit.
   - Mẫu `fist_thumb_up`: nắm tay, ngón cái dựng dọc cạnh ngón trỏ, ba đốt lệch 40/80/85° khỏi trục bàn tay. Mẫu `relaxed`: ngón hơi cong 18/24/12°, ngón cái nằm cạnh ngón trỏ. Mẫu có khóa `thumb` thì đặt cả ngón cái.
   - Nhiều `--handshape` cùng một tay được áp dụng theo thứ tự thời gian và chuyển mượt sang nhau trong 0,12 giây; trước đây chỉ mẫu đầu tiên có hiệu lực.
   - `--contact-swivel`: trong đoạn chạm, mỗi khuỷu tay được xoay quanh trục vai tới cổ tay, cổ tay giữ nguyên vị trí, sao cho cẳng tay thẳng hàng với bàn tay nhất. Có phạt khi khuỷu cao quá vai, ra sau lưng, hoặc lọt vào vùng elip quanh thân đo trên Master v1 (`TORSO_KEEP_OUT`). Góc khuỷu được làm mượt theo thời gian. Trước đó, mỗi bàn tay được xoay quanh trục đứng (giữ lòng bàn tay trái ngửa, ngón cái phải dựng) theo góc làm cổ tay gập ít nhất, lấy trung bình trên ba frame của đoạn chạm. S004: tay trái −45°, tay phải +35°.
   - `--forearm-twist F1:F2`: tỷ lệ độ xoắn cẳng tay đặt lên `lowerarm01` và `lowerarm02`, phần còn lại ở `wrist`. Mặc định `0:0.5` giữ cách cũ; S004 dùng `0.3:0.4`, vì xoay sấp ngửa xảy ra dọc cả cẳng tay chứ không ở khớp cổ tay.
   - `--wrist-limit DEG`: giới hạn độ gập cổ tay so với đường cẳng tay, giữ nguyên độ xoắn. S004 dùng 35°; giới hạn tác động 6 frame tay trái và 7 frame tay phải, đều ở lúc tay đang hạ, khi MediaPipe đoán hướng bàn tay sai ở mép khung hình.
   - `retarget.json` ghi thêm `hand_yaw_deg`, góc khuỷu và độ gập cổ tay theo từng frame chạm, `forearm_twist_split`, `wrist_limit_deg`, `wrist_frames_limited`.
8. **Bổ sung cho S005 0.3.0-draft**, trong `retarget_landmarks_to_sign.py`. Các tùy chọn mới đều tắt theo mặc định.
   - `--body-contact SIDE:START:END[:GAP_CM]`, lặp lại cho từng tay, tay nằm ngoài khai báo sau: trong khoảng thời gian, cổ tay đặt đúng vị trí trên ảnh video; nắm tay được đẩy về phía thân tới khi khớp gần ngực nhất cách mặt áo `GAP_CM`; bàn tay nối tiếp cẳng tay, lòng bàn tay hướng vào ngực. Khuỷu được chọn quanh trục vai tới cổ tay sao cho gần vị trí khuỷu trên ảnh, cẳng tay áp ngực mà không xuyên áo; tay khai báo sau phải vắt phía trước cẳng tay khai báo trước và được phép nổi khỏi ngực nếu cần. Mặt áo lấy từ lưới `EDU_NeutralTop` lúc nghỉ, bỏ phần tay áo (lớp `Torso`).
   - Vị trí trên ảnh đo bằng thước lấy từ tư thế đứng nghỉ đầu video (`--body-reference-end`, mặc định 0,8 giây): ngang tính từ tâm hông theo bề rộng vai, đứng tính từ hông theo khoảng vai tới hông. Người ký khuỳnh vai khi ôm nên bề rộng vai trên ảnh co khoảng 13%; dùng vai của từng frame làm thước sẽ lệch.
   - `--body-follow`: ngoài khoảng chạm, hai tay đó vẫn bám vị trí cổ tay và khuỷu trên ảnh, giữ độ sâu (đưa ra trước mặt áo nếu cần) và hướng bàn tay so với cẳng tay của bản dựng từ điểm mốc; chuyển mượt sang tư thế chạm. Sau đó làm mượt lại các xương cánh tay bán kính 2 frame.
   - `--body-hand-up 0..1`, `--body-flex DEG`: xoay bàn tay từ đường cẳng tay về hướng dựng đứng, và gập về phía lòng bàn tay. S005 dùng 0,6 và 10°.
   - `--body-protract DEG`: xoay `clavicle` quanh trục đứng để vai khuỳnh ra trước trong khoảng chạm. Để hỗ trợ, IK cánh tay nay tính từ vị trí và hướng vai sau khi xoay `clavicle`; khi `clavicle` đứng yên kết quả không đổi.
   - `retarget.json` ghi thêm `body_contact`: thước ảnh, và theo từng frame sai lệch cổ tay và khuỷu so với ảnh, độ lún vào áo, khoảng hở cẳng tay, độ chồng hai cẳng tay, độ nổi khỏi ngực.
9. **Khóa biểu cảm trung tính cho mọi ký hiệu**: Action nay có slot `OBJECT` và slot `KEY`; cả 6 Morph Target `NMM_` được đặt khóa 0 ở frame đầu và cuối. `retarget.json` ghi `nmm_keys`. Đã thử dựng nhắm mắt cho S005 bằng `NMM_EYE_BLINK_L/R` kèm co xương `eye.L/R` theo quy ước TASK-0006; trong Blender hiển thị đúng nhưng GLB không giữ được đường cong, nên đã bỏ tùy chọn này khỏi script (Known issues 13).
10. **Bổ sung cho S006 0.3.0-draft**, trong `retarget_landmarks_to_sign.py`. Các tùy chọn mới đều tắt theo mặc định; dựng lại S004 và S005 bằng lệnh hiện hành cho keyframe trùng tuyệt đối với bản đã commit.
   - `--image-follow SIDE[:START:END]`: một tay bám vị trí cổ tay và khuỷu trên ảnh như `--body-follow`, không cần chạm thân; có thể giới hạn trong một khoảng thời gian, vào và ra trong 0,25 giây. S006 bắt đầu bám từ lúc tay đưa lên, vì lúc tay buông, vị trí ảnh nằm trong lớp quần rộng của Master.
   - `--thumb-pinch SIDE:START:END`: ngón cái được giải như hai đoạn, đốt đầu rồi hai đốt sau thẳng, hướng tới trung điểm đầu ngón trỏ và ngón giữa; khớp gốc cong về phía mu bàn tay.
   - `--mouth-contact SIDE:START:END[:FORWARD_CM]`: dời cổ tay để tâm ba đầu ngón cái, trỏ, giữa của nhân vật nằm ở đuôi xương `oris05`, chỗ hai môi gặp nhau, cách ra trước `FORWARD_CM` theo hướng mặt; điểm này đi theo đầu. Hướng bàn tay được nắn 40% về thẳng với cẳng tay, vì dời cổ tay mà giữ nguyên hướng tay làm cổ tay gập tới 80°. Vào và ra trong 0,15 giây.
   - Mẫu `bunched_tight`: chụm 62/52/32°.
   - `retarget.json` ghi thêm `fingertip_constraints`.

### Tham chiếu và đoạn sử dụng

| Sign | Từ | Video QIPEDC | Đoạn | Tham số | Mức chắc chắn |
|---|---|---|---|---|---|
| S004 | giúp đỡ | W01497B "giúp đỡ" | 0,15–1,95 giây | depth 0,5; hand depth 1,0; tay phải `relaxed` → `fist_thumb_up` 0,3–1,72 giây → `relaxed`, tay trái `relaxed` → `flat` → `relaxed`; tiếp xúc 0,6–1,62 giây, khe 2,5 cm, ngửa 0,6, ngón cái 0,9; chọn khuỷu; xoắn 0,3:0,4; giới hạn cổ tay 35° | Đúng từ; chưa xác nhận biến thể |
| S005 | yêu | W03373B "thương yêu" | 1,00–3,10 giây | depth 0,5; hand depth 1,0; hai tay `fist`; chạm thân: phải 1,55 đến 2,8 giây, trái 1,62 đến 2,8 giây, khe 1,5 cm; bám ảnh cả đoạn; bàn tay dựng 0,6; vai khuỳnh 20°; đầu 1,0 | Gần nghĩa; cần chọn biến thể cho "yêu" |
| S006 | ăn | W00042 "ăn uống", phần đầu | 1,50–2,30 giây | depth 0,5; hand depth 0,3; lead-out 16; tay phải `bunched_tight`; bám ảnh từ 1,72 giây; ngón cái chụm 1,6 đến 2,3 giây; đầu ngón chạm giữa môi 2,05 đến 2,25 giây; đầu 1,0 | Một phần của từ ghép; "đồ ăn" D0444 có cùng động tác mở đầu |

Video lấy qua bản sao Hugging Face `Lakeserl/SignConnect`. Sau đó đã tải lại từ trang gốc theo dạng `https://qipedc.moet.gov.vn/videos/<mã>.mp4`; cả sáu tệp W01497B, W03373B, W00042, D0444, W04058B, W03451 trùng từng byte với bản sao. Video và tệp điểm mốc **không** đưa vào repo vì chưa rõ quyền sử dụng.

## Created and modified files

- Mới: `blender/scripts/retarget_landmarks_to_sign.py`, `blender/scripts/render_sign_review.py`
- Mới, mỗi `Snnn` trong S004, S005, S006:
  - `blender/working/signs/Snnn/Snnn.blend`
  - `blender/working/signs/Snnn/evidence/{working-copy,retarget,blender-validation,glb-export}.json`
  - `blender/working/signs/Snnn/previews/{Snnn-key-poses.png,Snnn-front-side.mp4,review.json}`, cùng ảnh cận bàn tay `S004-hands.png`, `S005-hands-left.png`, `S005-hands-right.png`, `S006-hands.png`
  - `assets/exports/signs/Snnn.glb`
- Sửa: `blender/working/signs/S004/sign.json`, `S005/sign.json`, `S006/sign.json`
- Mới: `docs/reports/artifacts/TASK-0011/` gồm kết quả validator và kiểm tra three.js; báo cáo này
- Cập nhật S004 0.3.0-draft: sửa `retarget_landmarks_to_sign.py`; mới `blender/scripts/measure_hand_contact.py`, `blender/working/signs/S004/evidence/contact-metrics.json`; tạo lại `S004.blend`, `S004.glb`, evidence, preview và `sign.json` của S004
- Cập nhật S004 0.4.0-draft: sửa `retarget_landmarks_to_sign.py`, `measure_hand_contact.py`; tạo lại `S004.blend`, `S004.glb`, evidence, preview, `sign.json`; `S004-v0.3-threejs-node-playback.json` đổi thành `docs/reports/artifacts/TASK-0011/S004-threejs-node-playback.json` cho bản hiện hành
- Cập nhật 2026-11-29: sửa `retarget_landmarks_to_sign.py`; tạo lại `S005.blend`, `S005.glb`, evidence, preview, `sign.json` của S005; tạo lại `.blend`, `.glb`, `retarget.json`, `blender-validation.json`, `glb-export.json` và `sign.json` của S004, S006; mới `docs/reports/artifacts/TASK-0011/S005-threejs-node-playback.json`, `S006-threejs-node-playback.json`, cập nhật `S004-threejs-node-playback.json` và ba tệp `Snnn-glb-validation.json`
- Cập nhật 2026-11-30: sửa `retarget_landmarks_to_sign.py`; tạo lại `S006.blend`, `S006.glb`, evidence, preview và `sign.json` của S006; cập nhật `S006-glb-validation.json`, `S006-threejs-node-playback.json`
- Không đưa vào commit: `blender/working/signs/Snnn/Snnn_base.blend`, là working copy trung gian, tạo lại được bằng lệnh ở mục dưới

## Commands actually executed

Chạy từ root repo, `B` là đường dẫn `blender.exe` 5.2.4. `RAW` là thư mục chứa `Snnn.raw.json`.

```text
certutil -hashfile blender/master/avatar_master.blend SHA256
%B% -b blender/master/avatar_master.blend --python blender/scripts/create_sign_working_copy.py -- --sign-id S004 --output blender/working/signs/S004/S004_base.blend --report blender/working/signs/S004/evidence/working-copy.json
  (tương tự S005, S006)

# Trích điểm mốc, ngoài repo, bằng studio của vsl-learn:
npm run eval -w studio -- <thư mục chứa S004.mp4, S005.mp4, S006.mp4> <eval.json>   với RAW_DIR=<RAW>

%B% -b blender/working/signs/S004/S004_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- --raw %RAW%/S004.raw.json --sign-id S004 --start 0.15 --end 1.95 --handshape R:relaxed:0.15:0.25 --handshape R:fist_thumb_up:0.3:1.72 --handshape R:relaxed:1.8:1.95 --handshape L:relaxed:0.15:0.25 --handshape L:flat:0.3:1.72 --handshape L:relaxed:1.8:1.95 --contact R:L:0.6:1.62:2.5:0.6 --contact-thumb-up 0.9 --contact-swivel --forearm-twist 0.3:0.4 --wrist-limit 35 --output-blend blender/working/signs/S004/S004.blend --report blender/working/signs/S004/evidence/retarget.json
  (lệnh S004 ở trên là của 0.4.0-draft. 0.3.0-draft: --end 2.2 --handshape R:fist --handshape L:flat --contact R:L:0.6:1.62:2.5:0.6 --contact-thumb-up 0.9. 0.2.0-draft: --end 2.2 --handshape R:fist)
  (lệnh trên cũng dùng cho S004 0.4.1-draft)
%B% -b blender/working/signs/S005/S005_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- --raw %RAW%/S005.raw.json --sign-id S005 --start 1.0 --end 3.1 --handshape L:fist --handshape R:fist --body-contact R:1.55:2.8:1.5 --body-contact L:1.62:2.8:1.5 --body-follow --body-hand-up 0.6 --body-protract 20 --head-weight 1.0 --output-blend blender/working/signs/S005/S005.blend --report blender/working/signs/S005/evidence/retarget.json
  (0.3.0-draft. 0.2.0-draft: chỉ --handshape L:fist --handshape R:fist)
%B% -b blender/working/signs/S006/S006_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- --raw %RAW%/S006.raw.json --sign-id S006 --start 1.5 --end 2.3 --hand-depth-scale 0.3 --lead-out 16 --outlier-deg 0 --handshape R:bunched_tight --image-follow R:1.72:2.3 --thumb-pinch R:1.6:2.3 --mouth-contact R:2.05:2.25 --head-weight 1.0 --output-blend blender/working/signs/S006/S006.blend --report blender/working/signs/S006/evidence/retarget.json
  (0.3.0-draft. 0.2.1-draft: --handshape R:bunched --outlier-deg 0, giữ đúng chuyển động của 0.2.0-draft, vốn dựng trước khi có bộ lọc; bật bộ lọc cho 0.3.0-draft không đổi kết quả nên vẫn giữ --outlier-deg 0)

%B% -b blender/working/signs/S004/S004.blend --python blender/scripts/validate_sign_animation.py -- --sign-id S004 --expected-clip S004_MAIN --output blender/working/signs/S004/evidence/blender-validation.json
%B% -b blender/working/signs/S004/S004.blend --python blender/scripts/export_sign_animation.py -- --clip S004_MAIN --output assets/exports/signs/S004.glb --report blender/working/signs/S004/evidence/glb-export.json
%B% -b blender/working/signs/S004/S004.blend --python blender/scripts/render_sign_review.py -- --output-directory blender/working/signs/S004/previews --resolution 360 480 --contact-sheet S004-key-poses.png --video S004-front-side.mp4 --frames 1 18 30 40 50 60 74
  (frames của S004 0.4.0-draft; tương tự S005 với frames 1 15 25 35 45 55 65 84; S006 với frames 1 16 22 28 34 40 49)
%B% -b blender/working/signs/S004/S004.blend --python blender/scripts/render_sign_review.py -- --output-directory blender/working/signs/S004/previews --views front side --focus-bone finger3-1.R --focus-distance 0.5 --resolution 360 360 --contact-sheet S004-hands.png --frames 20 30 40 50
  (tương tự S005 với finger3-1.R và finger3-1.L, frames 25 35 45 55; S006 với finger3-1.R, frames 22 26 30 34)
%B% -b blender/working/signs/S004/S004.blend --python blender/scripts/measure_hand_contact.py -- --output blender/working/signs/S004/evidence/contact-metrics.json --window 22 53
  (đo bản 0.2.0-draft và 0.3.0-draft bằng cùng lệnh trên tệp lấy từ `git show f1c7b76:...` và `git show cf35186:...`, kết quả để ngoài repo)

# Kiểm tra hồi quy: dựng lại S005, S006 bằng lệnh cũ thêm --outlier-deg 0 vào thư mục tạm, so từng keyframe với bản đã commit
%B% -b blender/working/signs/S005/S005_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- <lệnh S005 ở trên> --outlier-deg 0 --output-blend <tạm>/S005r.blend --report <tạm>/S005r.json
  (tương tự S006; chênh lệch lớn nhất 0 ở cả hai)
# Kiểm tra hồi quy 2026-11-29 sau khi sửa IK vai và thêm khóa NMM: so keyframe xoay của S004, S006 mới với bản trong HEAD 5f963b4
  (S004: 164 đường cong, lệch lớn nhất 4e-6; S006: 88 đường cong, lệch 0; phần thêm chỉ là 6 đường cong NMM bằng 0)
# Kiểm tra hồi quy 2026-11-30 sau khi thêm --image-follow, --thumb-pinch, --mouth-contact: dựng lại S004, S005 bằng lệnh hiện hành, so với HEAD 76d2df8
  (S004: 170 đường cong, S005: 178 đường cong; lệch 0 ở cả hai)

npm ci
node tools/validate-sign-package.mjs --report docs/reports/artifacts/TASK-0011/sign-package-validation.json --pilot-glb assets/exports/technical/task-0009/technical-sign-pipeline-pilot.glb --pilot-clip TECH_HAND_FACE_TEST
node tools/validate-sign-package.mjs --report docs/reports/artifacts/TASK-0011/S004-glb-validation.json --pilot-glb assets/exports/signs/S004.glb --pilot-clip S004_MAIN
  (tương tự S005, S006)
npm run verify:master
node <script ngoài repo> <root repo> Snnn   # GLTFLoader.parse + AnimationMixer trong Node, lấy mẫu mọi frame; ghi Snnn-threejs-node-playback.json cho S004, S005, S006
# So khớp S005 với video: vị trí khuỷu và cổ tay của nhân vật theo từng frame so với điểm mốc ảnh, cùng thước tư thế nghỉ; script và kết quả ngoài repo
```

Trong quá trình phát triển, script được chạy nhiều lần với các tham số khác vào thư mục tạm ngoài repo để so sánh với video; chỉ lần chạy cuối ở trên được ghi vào repo.

## Test matrix

| Check | Evidence | Status |
|---|---|---|
| Master hash và manifest | `npm run verify:master` | PASS |
| Working copy từ Master, frame 1 neutral | `evidence/working-copy.json` × 3 | PASS |
| Retarget không đổi rig, binding, geometry, transform, Morph Target; chỉ thêm một Action | `evidence/retarget.json` × 3, `rig_inventory_unchanged` | PASS |
| Blender 5.2.4, 137 bone, hierarchy, binding, 6 NMM, 30 FPS, timeline, neutral frame 1, Action `Snnn_MAIN` | `evidence/blender-validation.json` × 3 | PASS |
| Linguistic review trong validator | như trên | NOT YET TESTED |
| Xuất GLB | `evidence/glb-export.json` × 3 | PASS |
| glTF 2.0, mesh và skin, clip đúng tên, thời lượng dương, 6 NMM, Khronos 0 lỗi 0 cảnh báo | `artifacts/TASK-0011/Snnn-glb-validation.json` × 3 | PASS |
| Schema metadata S001–S006 và có đủ tệp sản xuất | `artifacts/TASK-0011/sign-package-validation.json` | PASS |
| Phát bằng three.js `GLTFLoader` và `AnimationMixer`, clip đúng, 411 track, 6 NMM, không lỗi trang | `artifacts/TASK-0011/threejs-playback.{json,jpg}` | PASS cho bản 0.2.0-draft; khi đó chưa kiểm tra trọng số biểu cảm |
| S004 0.4.0-draft nạp bằng `GLTFLoader` và lấy mẫu `AnimationMixer` trong Node, clip đúng, 2,467 giây, 411 track, 6 NMM; không render trong trình duyệt | `artifacts/TASK-0011/S004-threejs-node-playback.json` | PASS |
| S004 0.4.0-draft tiếp xúc hai tay, frame 22–53: khe 2,31–2,44 cm, lệch ngang tối đa 0,38 cm, lòng bàn tay trái ngửa 0,96, ngón cái phải hướng lên 0,999 | `S004/evidence/contact-metrics.json` | PASS |
| S004 0.4.0-draft độ gập cổ tay: đoạn chạm tối đa 13,6° phải, 10,3° trái; toàn hoạt ảnh tối đa 35° | `S004/evidence/contact-metrics.json` | PASS |
| Dựng lại S005, S006 bằng script mới với lệnh cũ và `--outlier-deg 0`: keyframe trùng bản đã commit | so sánh ngoài repo | PASS |
| S004 0.4.1-draft, S006 0.2.1-draft: keyframe xoay so với HEAD 5f963b4, lệch tối đa 4e-6 và 0 | so sánh ngoài repo | PASS |
| S006 0.3.0-draft khớp video, 1,5 đến 2,3 giây: cổ tay lệch trung bình 2,9 cm, tối đa 5,8 cm (0.2.1-draft 4,7 / 10,6); khuỷu 5,3 / 8,0 cm (0.2.1-draft 3,5 / 6,3); đầu ngón cách điểm giữa môi 0,7 đến 0,9 cm trong đoạn chạm | so sánh ngoài repo; `S006/evidence/retarget.json` | PASS |
| S006 0.3.0-draft độ gập cổ tay tối đa 53,2° (0.2.1-draft 53,8°); độ thay đổi tốc độ góc lớn nhất 8,6° (0.2.1-draft 10,1°) | `measure_hand_contact.py`, ngoài repo | PASS |
| Dựng lại S004, S005 sau khi thêm tùy chọn cho S006: keyframe trùng tuyệt đối với HEAD 76d2df8 | so sánh ngoài repo | PASS |
| GLB S004, S005, S006: trọng số mặc định 6 `NMM_` bằng 0; nạp bằng `GLTFLoader`, lấy mẫu mọi frame, ảnh hưởng `NMM_` lớn nhất 0; clip đúng, 412 track | `artifacts/TASK-0011/Snnn-threejs-node-playback.json` | PASS |
| S005 0.3.0-draft khớp video, đoạn 1,7 đến 2,7 giây: cổ tay phải/trái lệch trung bình 0,1/0,3 cm, khuỷu phải/trái 0,9/4,3 cm; cả đoạn 1,0 đến 3,1 giây cổ tay tối đa 3,1 cm | so sánh ngoài repo; số theo frame trước bước làm mượt ở `S005/evidence/retarget.json` | PASS |
| S005 0.3.0-draft độ mượt: độ thay đổi tốc độ góc lớn nhất của các xương tay 6,2°, bản 0.2.0-draft 15,3° | `measure_hand_contact.py`, ngoài repo | PASS |
| Trang `/technical-sign-preview` của web | trang đang gắn cứng GLB pilot TASK-0009 | SKIPPED |
| So sánh bằng mắt với video tham chiếu | thực hiện ngoài repo vì ảnh có khung hình QIPEDC; kết luận ở mục Known issues | PASS cho vị trí và quỹ đạo chính; xem hạn chế |
| Technical review của 3D Lead | | NOT YET TESTED |
| Reference verification | | NOT YET TESTED |
| Linguistic review bởi người thành thạo | | NOT YET TESTED |

`npm run check` toàn bộ chưa chạy: SKIPPED. Task không sửa `apps/web`, `data/` hay schema.

## Evidence and generated artifacts

| Tệp | SHA-256 |
|---|---|
| `assets/exports/signs/S004.glb`, 0.4.1-draft | `19885A27A83236B3E5EA44F4C8CA9E265E08064AED3C6A979DE61702708558F9` |
| `assets/exports/signs/S005.glb`, 0.3.0-draft | `C32BC2EDF27CB99AC4C4C88001646789DD532A21FB03186BDBF8600F2DADA74E` |
| `assets/exports/signs/S006.glb`, 0.3.0-draft | `1626309EB1CE7CBB36A37DB517212C638D1BEA8C3D6A6E2D5AB8463D596007C1` |
| `blender/working/signs/S004/S004.blend`, 0.4.1-draft | `4EC4B2532CCC944C4DEDFAC9F3ACD19D9EBA836DF2EDF32347C7B1C9F1B0F698` |
| `blender/working/signs/S005/S005.blend`, 0.3.0-draft | `E9C0E3BC4158E6DA012809DF70A403D670C326F369137E81F421A41BC12C84E6` |
| `blender/working/signs/S006/S006.blend`, 0.3.0-draft | `277A216586D10ECC0C6EE917F75AD50C8426E688FA76D37A5C790E5594AF43AD` |
| Điểm mốc S004, ngoài repo | `F831DB5CE90B1E19F1802F6EFA4018861C7C1F9DAEE6815ECDC641AB84566D55` |
| Điểm mốc S005, ngoài repo | `8439F032FE0592F74AA858BD4F3068322C3805BBF62BE5DBC33EA45E86822E2A` |
| Điểm mốc S006, ngoài repo | `7917937C5DACF1FF3850769AE64416373CDBD078FD26C617855DCB331BB3AA7B` |

| Sign | Frame | Thời lượng | Bone có key |
|---|---|---|---|
| S004 | 1–74 | 2,47 giây | 41 |
| S005 | 1–84 | 2,80 giây | 43, thêm hai `clavicle` |
| S006 | 1–49 | 1,63 giây | 23, chỉ tay phải làm ký hiệu |

## Known issues and limitations

1. **Hình dạng bàn tay đã sửa bằng mẫu, còn cần tinh chỉnh tay.** Bản 0.1.0-draft dựng theo điểm mốc chỉ gập ngón khoảng một nửa. Bản 0.2.0-draft dùng mẫu `fist` và `bunched`; so bằng ảnh cận thì gần video hơn rõ rệt. Còn lại:
   - S004: đã xử lý ở 0.3.0-draft và 0.4.0-draft, xem mục 10 và 11; từ 0.4.0-draft tay thả lỏng trước và sau ký hiệu.
   - S006: đã xử lý ở 0.3.0-draft, xem mục 14.
   - Mẫu gập ngón áp dụng cho cả đoạn ký hiệu, nên lúc tay đang đưa lên cũng đã nắm hoặc chụm.
2. **Chưa có biểu cảm.** S005 tham chiếu có nhắm mắt và mỉm cười; chưa có `NMM_` nào khác 0 trong GLB, xem mục 13. Đầu S005 đã cúi và nghiêng theo video.
3. **Vị trí tay so với người ký.** S005 từ 0.3.0-draft bám vị trí ảnh, xem mục 12. S006 đã neo theo miệng nên chạm đúng. Với S004 0.3.0-draft, độ cao tay trái so với vai và hông khớp video ở bốn mốc thời gian (tỷ lệ 0,44/0,29/0,26/0,32 so với 0,44/0,30/0,26/0,31 trong video); đỉnh động tác nâng tay thấp hơn video một chút.
4. **Độ sâu MediaPipe không đáng tin.** Phải nén độ sâu, và với S006 phải dùng tiếp xúc 2D để đặt tay lên miệng. Tham số chọn theo từng ký hiệu sau khi so với video, ghi trong `retarget.json`.
5. **Hai trong ba ký hiệu dùng video gần nghĩa:** "thương yêu" cho "yêu", phần đầu "ăn uống" cho "ăn".
6. **Công cụ trích điểm mốc nằm ngoài repo**, trong studio của dự án `vsl-learn`. Người khác chưa tự chạy lại được bước này; tệp điểm mốc cũng chưa được đưa vào repo vì chưa rõ quyền sử dụng.
7. **Quan sát về Master, không do task này gây ra:**
   - Object `Human.rig` có phép xoay khoảng 14° quanh trục đứng. Script tính trong không gian armature nên không bị ảnh hưởng, nhưng nhân vật hơi xoay trong viewer.
   - Áo bị hở ở vai khi tay giơ cao, thấy rõ trong preview.
   - Báo Huy Anh xem xét.
8. Báo cáo validator theo từng GLB dùng tham số `--pilot-glb`, nên trường `classification` trong các tệp `Snnn-glb-validation.json` ghi `TECHNICAL_FIXTURE_NOT_A_SIGN`. Nhãn này đến từ validator; các GLB là `SIGN_PRODUCTION_CANDIDATE` theo `glb-export.json`.
9. Node 24.16.0 khác `.nvmrc` 24.22.2.
10. **S004 0.3.0-draft so với 0.2.0-draft**, đo bằng `measure_hand_contact.py`, frame 22–53 là lúc hai tay chạm nhau:

    | Số đo | 0.2.0-draft | 0.3.0-draft |
    |---|---|---|
    | Khe giữa khớp thấp nhất của nắm tay phải và lòng bàn tay trái | −11,61 đến +6,62 cm | 2,39 đến 2,50 cm |
    | Lệch ngang khỏi tâm lòng bàn tay, tối đa | 9,04 cm | 0,23 cm |
    | Lòng bàn tay trái ngửa, thành phần Z của pháp tuyến | −0,81 đến 0,99, có frame lật úp | 0,96 |
    | Ngón cái phải hướng lên, thành phần Z | 0,46 đến 0,74 | 0,97 đến 0,98 |
    | `wrist.R` tốc độ tối đa, độ thay đổi tốc độ tối đa | 58,1 °/frame, 33,8 | 26,9 °/frame, 10,6 |
    | `wrist.L` tốc độ tối đa, độ thay đổi tốc độ tối đa | 25,7 °/frame, 17,0 | 18,4 °/frame, 13,8 |

    Khe khoảng 2,5 cm tính giữa các khớp xương nằm trong lớp da, nên trên ảnh cận hai tay vừa chạm, không xuyên. Cánh tay trên và cẳng tay không đổi giữa hai bản vì ràng buộc chỉ tác động lên cổ tay và đường IK của tay phải trong đoạn chạm. Còn lại: nắm tay vẫn là mẫu kỹ thuật; hướng lòng bàn tay trái là trung bình của đoạn chạm nên không theo các dao động nhỏ trong video.
11. **S004 0.4.0-draft so với 0.3.0-draft**, cùng script đo:

    | Số đo | 0.2.0-draft | 0.3.0-draft | 0.4.0-draft |
    |---|---|---|---|
    | Độ gập cổ tay phải so với cẳng tay, đoạn chạm, tối đa | 35,6° | 72,8° | 13,6° |
    | Độ gập cổ tay trái, đoạn chạm, tối đa | 82,7°, do frame lật | 62,1° | 10,3° |
    | Độ gập cổ tay, toàn hoạt ảnh, tối đa trái / phải | 82,7° / 59,2° | 62,1° / 72,8° | 35,2° / 35,0° |
    | Khe nắm tay và lòng bàn tay, đoạn chạm | −11,61 đến +6,62 cm | 2,39 đến 2,50 cm | 2,31 đến 2,44 cm |
    | Ngón cái phải hướng lên | 0,46 đến 0,74 | 0,97 đến 0,98 | 0,999 |
    | `wrist.R` tốc độ tối đa, độ thay đổi tốc độ tối đa | 58,1 °/frame, 33,8 | 26,9 °/frame, 10,6 | 24,2 °/frame, 15,1 |
    | `wrist.L` tốc độ tối đa, độ thay đổi tốc độ tối đa | 25,7 °/frame, 17,0 | 18,4 °/frame, 13,8 | 11,2 °/frame, 8,2 |

    Nguyên nhân của 0.3.0-draft: ngón cái theo điểm mốc nằm gần song song trục bàn tay, nên xoay cho ngón cái hướng lên đã dựng đứng cả bàn tay; khuỷu tay vẫn theo video, nên cổ tay phải gập ngửa khoảng 50° và khuỷu trái bị kéo sát thân. Ở 0.4.0-draft, khuỷu ra ngoài áo, cách trục giữa 0,21–0,32 m, cẳng tay gần nằm ngang như video. Còn lại: độ thay đổi tốc độ `wrist.R` lớn nhất 15,1 ở frame 56, lúc hai tay rời nhau; nhìn video chưa thấy giật nhưng cần 3D Lead xem. Ngón cái trái giữ ở tư thế trung vị của điểm mốc nên hơi nhô khỏi lòng bàn tay. Hằng số `TORSO_KEEP_OUT` đo trên Master v1 với áo hiện tại; đổi trang phục thì cần đo lại.
12. **S005 0.3.0-draft so với 0.2.0-draft**, sai lệch vị trí trên mặt phẳng ảnh so với điểm mốc video, đơn vị cm, cùng thước tư thế nghỉ, lấy mỗi 0,1 giây:

    | Số đo | 0.2.0-draft | 0.3.0-draft |
    |---|---|---|
    | Cổ tay, cả đoạn 1,0 đến 3,1 giây, trung bình / tối đa | 7,4 / 14,6 | 0,6 / 3,1 |
    | Khuỷu, cả đoạn, trung bình / tối đa | 7,4 / 13,6 | 2,7 / 6,8 |
    | Cổ tay phải / trái, đoạn ôm 1,7 đến 2,7 giây, trung bình | 4,5 / 7,3 | 0,1 / 0,3 |
    | Khuỷu phải / trái, đoạn ôm, trung bình | 3,7 / 12,2 | 0,9 / 4,3 |
    | Khoảng hở cẳng tay phải tới mặt áo, đoạn ôm, trung bình | không đo | 2,1 cm |
    | Độ thay đổi tốc độ góc lớn nhất của xương tay | 15,3° | 6,2° |
    | Độ gập cổ tay so với cẳng tay, tối đa trái / phải | 62,8° / 64,8° | 63,9° / 63,4° |

    So bằng mắt từng khung với video: tay đưa lên từ hai bên, bắt chéo ôm ngực, tay trái ngoài, nắm tay ở vai đối diện, khuỷu khép sát sườn, đầu cúi nghiêng, rồi hạ thành tay bắt chéo trước bụng. Còn lại:
    - Áo của Master dày hơn ngực thật khoảng 5 cm. Để cẳng tay trái vắt trước cẳng tay phải, nắm tay trái nổi khỏi mặt áo 6,6 đến 9,3 cm trong đoạn ôm; người ký thật đặt nắm tay trái tựa trên cổ tay phải nên cũng nổi nhưng ít hơn. Khuỷu trái vì vậy lệch trung bình 4,3 cm.
    - Khớp vai nằm trong khối áo nên chỉ kiểm tra xuyên áo cho cẳng tay; cánh tay trên có thể chìm một phần trong áo, tay áo che đi. Độ lún cẳng tay vào áo lớn nhất 0,6 cm trung bình dọc cẳng tay, ở 1,37 giây lúc tay đang đưa lên; hai cẳng tay chạm nhau tối đa 3,2 cm ở 1,5 giây.
    - Độ khuỳnh vai là hằng số 20° cho cả đoạn ôm, chọn khi so với video; chưa đo theo từng frame.
    - Tư thế kết thúc vẫn trở về chữ A của Master; người ký hạ tay về trước bụng.
    - Hằng số và vùng áo phụ thuộc `EDU_NeutralTop` của Master v1.
13. **Trọng số biểu cảm trong GLB.** Trước 2026-11-29, các GLB S004, S005, S006 không có khóa `NMM_` nên exporter ghi trọng số mặc định 1 cho cả 6 target, và `GLTFLoader` nạp với cả 6 biểu cảm ở mức 1. GLB S004 0.4.0-draft đã push mang lỗi này. Đã sửa bằng khóa 0 (mục 8 và 9 của Implemented changes), kiểm tra bằng three.js trong Node. Khi thử nhắm mắt cho S005, track `weights` trong GLB chỉ còn 2 mốc đầu clip với giá trị sai, trong khi Blender hiển thị đúng; GLB S001 trên `main` cũng chỉ có track 2 mốc toàn số 0. Cần Huy Anh xem bước `export_sign_animation.py` trước khi dựng biểu cảm cho ký hiệu.

14. **S006 0.3.0-draft so với 0.2.1-draft**, cùng thước tư thế nghỉ, mỗi 2 frame trong đoạn 1,5 đến 2,3 giây:

    | Số đo | 0.2.1-draft | 0.3.0-draft |
    |---|---|---|
    | Cổ tay, trung bình / tối đa | 4,7 / 10,6 cm | 2,9 / 5,8 cm |
    | Khuỷu, trung bình / tối đa | 3,5 / 6,3 cm | 5,3 / 8,0 cm |
    | Đầu ngón tới miệng lúc đang đưa lên, 1,7 đến 1,9 giây, so với video | xa hơn video 7 đến 14 cm | lệch dưới 4 cm |
    | Đầu ngón trong đoạn chạm | môi dưới và cằm, cuối đoạn trượt sang má | giữa môi, cách điểm môi dưới 1 cm |
    | Độ gập cổ tay tối đa | 53,8° | 53,2° |
    | Độ thay đổi tốc độ góc lớn nhất, xương tay phải | 10,1° | 8,6° |

    Trong đoạn chạm, cổ tay lệch vị trí ảnh 4 đến 6 cm vì ràng buộc ưu tiên đặt đầu ngón đúng môi nhân vật, mà tỷ lệ mặt và bàn tay nhân vật khác người ký; khuỷu vì vậy cũng lệch hơn bản trước. Lúc tay buông đầu đoạn vẫn theo bản dựng từ điểm mốc, vì vị trí ảnh nằm trong lớp quần rộng của Master. Chưa có khẩu hình.

## Git branch and commit information

- Branch: `feat/task-0011-mien-signs-s004-s006`, base `b030fcd7d63ee564354ba3d5b20ed479dd2b4b39`.
- Commit trên branch; đã push tới `5f963b4` ngày 2026-11-28 theo yêu cầu chủ task, các commit sau chưa push:
  - `d8711b2` feat(blender): add landmark retarget and sign review rendering
  - `02f5bc8` feat(sign): add S004-S006 draft animations from reference video
  - `2886cb1` docs: record TASK-0011 sign drafts S004-S006
  - `f1c7b76` docs: record TASK-0011 commit hashes
  - `cf35186` feat(sign): refine S004 to 0.3.0-draft with two-hand contact
  - `5f963b4` feat(sign): straighten S004 forearms and wrists for 0.4.0-draft
  - `76d2df8` feat(sign): follow the reference video for S005 0.3.0-draft, đã push 2026-11-30
  - Commit S006 0.3.0-draft được tạo sau khi viết báo cáo này, nên không tự ghi được hash của chính nó; xem `git log`.
- `Snnn_base.blend` không đưa vào commit.

## Outstanding blockers

- Thảo xác nhận nguồn và quyền sử dụng video QIPEDC, chọn biến thể cho "yêu" và "ăn"; khi đó mới chuyển `REFERENCE_READY`.
- Chưa có người thành thạo để linguistic review.
- Trang xem trước web chỉ tải GLB pilot; cần Nhật cho phép chọn GLB ký hiệu nếu muốn browser review trong app.
- Bước export chưa giữ được hoạt ảnh Morph Target; cần Huy Anh xem trước khi dựng biểu cảm.

## Owner manual acceptance checklist

- [ ] Xem `Snnn-front-side.mp4` và `Snnn-key-poses.png` của cả ba ký hiệu.
- [ ] Mở `Snnn.blend` trong Blender 5.2.4, phát `Snnn_MAIN`, xem cận hai bàn tay.
- [ ] Xem các ảnh cận `Snnn-hands*.png`; xác nhận nắm tay S004, S005 và bàn tay chụm S006 đạt hay cần tinh chỉnh.
- [ ] S004 0.4.0-draft: xem `S004-hands.png` và `S004-front-side.mp4`, xác nhận nắm tay giơ ngón cái nằm trên giữa lòng bàn tay trái, cẳng tay và cổ tay thẳng hàng, khuỷu không xuyên áo, lúc hai tay rời nhau ở frame 56 không giật.
- [ ] S005 0.3.0-draft: xem `S005-front-side.mp4`, `S005-key-poses.png`, `S005-hands-*.png`; xác nhận tư thế ôm, tay trái ngoài, nắm tay trái nổi khỏi ngực có chấp nhận được không.
- [ ] Mở GLB S004, S005, S006 trong viewer, xác nhận khuôn mặt trung tính.
- [ ] S006 0.3.0-draft: xem `S006-hands.png`, `S006-front-side.mp4`; xác nhận đầu ngón chụm chạm giữa môi; quyết định có lặp động tác chạm miệng không.
- [ ] Quyết định có dựng biểu cảm cho S005 không.
- [ ] Xác nhận không có xuyên mesh hoặc méo da ở cổ tay và vai.
- [ ] Commit trên branch task khi đã hài lòng.

## Next recommended tasks

- Tinh chỉnh tay trong Blender theo checklist, rồi xuất lại GLB với `animation_version` mới.
- Đưa bước trích điểm mốc vào repo nhóm, nếu nhóm chấp nhận cách dựng từ video.
- Gửi preview cho người thành thạo khi có người kiểm chứng.

Không tự động bắt đầu task kế tiếp.
