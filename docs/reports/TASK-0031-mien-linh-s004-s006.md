# TASK-0031 — Đưa S004–S006 bản mới sang nhân vật Linh

- Ngày/Timezone: 2026-12-01, Asia/Ho_Chi_Minh; lần chỉnh 2 đến 7 ngày 2026-12-02, lần chỉnh 8 ngày 2026-12-03, lần chỉnh 9 đến 11 ngày 2026-12-04, lần chỉnh 12 và 13 ngày 2026-12-05, lần chỉnh 14 và 15 ngày 2026-12-07
- Branch/base commit: `feat/task-0031-mien-linh-signs` từ `origin/nhatdoankhanh/task-0023-home-linh` tại `b51ce63`, gộp thêm `feat/task-0011-mien-signs-s004-s006` tại `067252e`
- Scope: dùng nhân vật Linh (VRoid AvatarSample_A) của Nhật cho ba ký hiệu của Lê Quang Miền: S004 "giúp đỡ" 0.4.1, S005 "thương yêu" 0.3.1, S006 "ăn" 0.3.0; bản gốc vẫn dựng trên Master Avatar v1.0.0 rồi chuyển sang Linh bằng `tools/retarget-sign-drafts.mjs`
- Overall status: PARTIAL. Kỹ thuật PASS, đã xem trên trang web của nhóm ngày 2026-12-07; duyệt kỹ thuật của 3D Lead và kiểm chứng ngôn ngữ chưa thực hiện. Lần chỉnh 15 làm thêm nhân vật Khang

## Executive summary

Theo yêu cầu chủ task, ba ký hiệu được chỉnh trên nhân vật Linh của Nhật thay cho Master. Bản gốc vẫn dựng bằng quy trình Blender của nhóm để giữ bộ kiểm tra; `linh-drafts.glb` được tạo lại từ S004 0.4.1, S005 0.3.1 và S006 0.3.0 rồi chỉnh riêng cho Linh. Khang chưa được làm lại trong task này.

Chạy nguyên script của Nhật với các bản mới cho thấy hai lỗi trên Linh. S005: script kéo hai cổ tay lùi 7,5 cm, hợp với bản 0.2 vốn chìa xa ngực, nhưng bản 0.3 đã áp ngực nên nắm tay phải lún vào người Linh, nắm tay trái lên sát cằm vì Linh có cổ ngắn. S006: mốc miệng ước lượng từ xương mắt nằm cao hơn đỉnh mũi và lọt vào trong mặt, nên bàn tay che cả mũi. Ngoài ra ngón cái hai tay S005 dựng lên khỏi nắm tay, lỗi có từ bản Master.

Lần chỉnh 2 (2026-12-02), theo nhận xét của chủ task sau khi xem bản đầu trên Linh: ngón cái phải S004 chưa tự nhiên, hai cánh tay S005 xuyên qua nhau, cổ tay phải S006 gập quá mạnh. Đo trên Linh: khớp gốc ngón cái gập 54°; trục hai cẳng tay S005 chỉ cách nhau 1 đến 4 cm trong khi tay áo cardigan dày tới 5,5 cm, 44 đến 68 đỉnh lưới tay áo trái lọt vào tay phải; cổ tay S006 gập 75°. Sau khi sửa: ngón cái giơ lên gần thẳng, khớp gốc 37°; cả cánh tay trái S005 đưa ra trước đè lên tay phải, còn 0 đến 2 đỉnh chạm nhau ở chỗ nắm tay tựa cổ tay áo; cổ tay S006 gập tối đa 45°, đầu ngón vẫn ở môi; mọi cổ tay trên Linh gập tối đa khoảng 50°. Có video góc thẳng, góc nghiêng và cận cho cả ba ký hiệu.

Lần chỉnh 3 (2026-12-02), theo yêu cầu chủ task: cổ tay không gập quá 25°, bắp tay không xuyên vào thân, chỉnh kỹ S006 từng frame cho cả hai cánh tay từ vai xuống. Đo trên lưới thật của Linh sau khi biến dạng, đếm đỉnh lưới tay áo lọt vào trong lưới thân (bỏ 10 cm bắp tay sát vai vì vùng nách luôn chạm áo): ở bản lần 2, S006 có trung vị 86 đỉnh bắp tay và 178 đỉnh cẳng tay lọt vào thân mỗi frame, do hai tay buông sát hông trong khi áo cardigan của Linh rộng 14 đến 16 cm mỗi bên tính từ giữa người, còn khớp vai chỉ cách giữa người 8 cm. Sau khi sửa: cổ tay gập tối đa 24,6° ở cả ba ký hiệu; S006 còn trung vị 24 đỉnh bắp tay, bằng mức nền của vùng nách, cẳng tay 0 đỉnh; S005 giảm từ 55 và 71 xuống 9 và 7; S004 cẳng tay từ 19 xuống 0. Pha đưa tay lên miệng và hạ tay của S006 được vẽ lại để bàn tay đi phía trước thân, khuỷu thấp, thay cho đường trượt sát bụng với khuỷu bật ngang của bản gốc.

Lần chỉnh 4 (2026-12-02), chỉ S004: clip nguồn mở đầu và kết thúc bằng tư thế reset của Master, hai bàn tay chống hông ở độ cao 0,93 m, rồi buông hai tay chụm trước háng, chỉ cách giữa người 9 cm. Trên áo rộng của Linh, công cụ phải đẩy cổ tay ra ngang tới 25 cm nên hai tay dang rộng. Thay bằng một tư thế nghỉ riêng cho Linh, chọn qua 6 phương án đo trên lưới thật: cổ tay cách giữa người 24 cm, cao 0,78 m, ra trước 12 cm, khuỷu hơi cong về sau, cổ tay gần thẳng. Pha chạm hai tay (frame 19 đến 52) giữ nguyên tới từng milimét.

Lần chỉnh 5 (2026-12-02), chỉ S004, theo nhận xét của chủ task: vai ở đầu và cuối động tác bị xoay rõ, ngón cái phải trông không thật. Vai: độ xoay quanh trục bắp tay đang mượn từ tư thế chống hông của nguồn trong khi khuỷu đã được đặt về sau, nên đường may vai áo xoắn chéo; nay độ xoay được tính từ mặt phẳng vai, khuỷu, cổ tay. Ngón cái: đốt bàn chỉ quay một nửa còn hai đốt ngoài dựng thẳng đứng, khớp gốc ưỡn ngược 36,6°; nay ngón cái theo trục cạnh bàn tay, khớp gốc 17°.

Lần chỉnh 6 (2026-12-02), chỉ S004, theo yêu cầu chủ task: ngón cái ngắn lại, không được gập ra sau so với bàn tay, khuỷu phải gập ngay từ khi đưa tay lên. Đo trên Linh: khi giơ, đốt bàn ngón cái ngả về phía đốt ngón tay 28° còn hai đốt ngoài chỉ 14°, tức khớp gốc ưỡn ra sau 14°; khuỷu phải gần thẳng (7°) từ frame 0 tới 16 rồi gập lên 95° trong 4 frame, khi hạ tay duỗi thẳng nhanh tương tự. Sau khi sửa: các đốt ngón cái ngả 27° / 30° / 33°, gập nhẹ vào trong ở mọi frame đang giơ; ngón cái ngắn đi khoảng 30% phần hai đốt ngoài; khuỷu gập dần 15°, 17°, 33°, 56°, 79°, 90° khi đưa lên và 78°, 59°, 37°, 21°, 15° khi hạ xuống.

Lần chỉnh 7 (2026-12-02), S005: quan sát trên Linh thấy đầu và cuối clip vẫn là tư thế reset chống hông của Master; trong pha ôm hai nắm tay nằm sát xương quai xanh, cẳng tay gần nằm ngang ngang vai, khuỷu cao (thấp hơn vai 13 đến 17 cm) và tay ngoài chìa trước ngực 30 cm, nhìn nghiêng giống thế thủ đấm bốc thay cho hai tay bắt chéo trên ngực như bản Master. Sau khi sửa: S005 dùng chung cách làm với S004 (tư thế nghỉ riêng, bắp tay xoay theo mặt phẳng khuỷu, khuỷu gập dần, ngón cái ngắn lại); trong pha ôm khuỷu hướng tới vị trí đích thấp và sát thân, hai cẳng tay bắt chéo dốc như bản Master.

Lần chỉnh 8 (2026-12-03), cả ba ký hiệu, theo nhận xét của chủ task: toàn bộ ngón tay và cổ tay bị lỗi nặng. Ba nguyên nhân, đều có từ lần chỉnh 2: (1) từ khi công cụ xoay bàn tay Linh để giới hạn cổ tay và đặt tư thế nghỉ, các ngón vẫn đi theo bàn tay nguồn của Master nên lệch khỏi lòng bàn tay; (2) độ xoắn giữa cẳng tay và bàn tay lên tới 70 đến 150°, Linh không có xương xoắn cẳng tay nên vùng cổ tay bị vặn sụp; (3) chép dáng ngón từ Master sang Linh làm ngón cái vặn dẹt và các ngón lúc nghỉ quặp, vì tư thế gốc của bàn tay hai bộ khung khác nhau. Sau khi sửa: cổ tay không còn xoắn ở mọi frame, bàn tay lúc nghỉ thả lỏng, nắm tay S005 gọn với ngón cái nằm ngang qua các ngón.

Lần chỉnh 9 (2026-12-04), S006, so với video gốc W00042 (QIPEDC "ăn uống"): người ký buông tay sát thân, đưa tay phải ra trước bụng với cẳng tay chĩa ra trước (1,74 đến 1,80 giây), nâng lên trước ngực phải, chạm miệng (2,00 đến 2,10 giây) rồi hạ xuống cằm; khuỷu phải luôn thấp, sát sườn. Trên Linh trước khi sửa: hai tay dang rộng ở đầu và cuối clip, bàn tay đi ngang qua giữa bụng với khuỷu bật ngang (dáng chống hông), và khi chạm miệng bắp tay giơ ngang ra cạnh. Sau khi sửa: tư thế nghỉ như S004 và S005, tay trái nghỉ suốt clip; tay phải đi lên ở phía trước bên phải thân, cẳng tay chĩa ra trước, khuỷu sát sườn; khi chạm miệng khuỷu ở thấp và trước thân. Theo mốc clip 0 ứng với 1,23 giây của video, các pha khớp video gốc tới khoảng 2,30 giây.

Lần chỉnh 10 (2026-12-04), S006, ngón tay: dáng chụm chép từ Master làm ngón cái thành mảnh dẹt nhọn ở gốc bàn tay, không chạm đầu các ngón, bốn ngón chỉ cong lòng chảo. Nay dựng dáng chụm trên khung Linh như nắm tay S005: bốn ngón gập vừa và khép về ngón giữa, ngón cái đối diện chạm đầu ngón trỏ và ngón giữa.

Lần chỉnh 11 (2026-12-04), S006, cổ tay và cánh tay: xem cận bốn hướng (trước, ngoài, sau, dưới). Cổ tay không còn lỗi sau lần chỉnh 8. Khuỷu phải gập tới 139° khi chạm miệng và lưới tay áo ở khuỷu sụp thành mỏm nhọn, vì miệng Linh chỉ cách khớp vai khoảng 15 cm. Khi rời miệng, bàn tay đi lên trước má trong khi video gốc trượt xuống cằm. Sau khi sửa: vai phải hạ và lùi nhẹ khi tay ở miệng, khuỷu còn 131 đến 133°; thêm pha cằm như video gốc; phần hạ tay mượt hơn.

Lần chỉnh 12 (2026-12-05), S006, theo yêu cầu chủ task: cổ tay không gập quá 5°. Cả hai cổ tay giữ trong 5° so với đường cẳng tay ở mọi frame, kể cả lúc chạm môi và cằm; đầu ngón vẫn đúng ở môi và cằm, cánh tay tự đổi hướng để bù.

Lần chỉnh 13 (2026-12-05), S005, thử nghiệm theo yêu cầu chủ task: biểu cảm khuôn mặt và dáng người bám video gốc W03373B. Trước đó Linh chỉ có khóa cho xương tay, đầu và mặt đứng yên. Đo trên điểm mốc MediaPipe của video: người ký quay đầu sang phải lúc tay phải đưa vào, rồi nghiêng đầu về vai trái khoảng 15° và cúi tới 29°, mắt nhắm chặt và cười mím môi từ khoảng 1,6 đến 2,5 giây, mở mắt dần tới 2,8 giây và vẫn cười khi hạ tay; vai nhô lên và khuỳnh ra trước, đường vai lệch xuống bên trái khoảng 2°. Sau khi sửa: Linh có đủ các pha đầu, mắt, miệng và vai đó theo đúng nhịp video; góc cúi giảm còn 75% vì tóc mái dày của Linh che mất mắt nhắm và nụ cười khi cúi đủ 29°.

Lần chỉnh 14 (2026-12-07), cả ba ký hiệu trên Linh, theo phiếu nhận xét của Thảo ngày 2026-12-05 (`Projects/Phieu_nhan_xet_tinh_chinh.docx`, ngoài repo) và quyết định của chủ task:
- Da quá trắng, khó nhìn từng ngón tay (S004, S005, S006): mọi vật liệu của Linh dùng `KHR_materials_unlit`, trang xem trước ký hiệu nạp Linh bằng `GLTFLoader` thường nên chỉ hiện màu texture, không có sáng tối; các ngón của một bàn tay dính thành một mảng sáng. Sau khi sửa, da thân (bàn tay, cánh tay, cổ, chân) nhận ánh sáng của trình xem, tông ấm hơn; ngón tay, kẽ ngón và nắm tay tách rõ khỏi tay áo. Mặt, mắt, tóc và quần áo giữ như cũ, vì khi cho nhận ánh sáng mặt Linh chuyển màu xám.
- S006 quá nhanh: clip trên Linh chậm lại 2 lần, 1,63 giây thành 3,27 giây; nút 1× của trình xem nay bằng 0,5× cũ, nút 0,5× bằng 0,25× cũ như Thảo đề nghị. Tư thế từng frame giữ nguyên. Nút 2× để xem lại tốc độ thật chưa có trong trình xem, cần Nhật thêm.
- S005 đổi tên thành "thương yêu" theo nhãn video W03373B; mã S005 giữ nguyên. Nhóm không làm thêm ký hiệu "yêu".
- Miệng S006 giữ khép theo video gốc: trong W00042 người ký khép môi suốt lúc tay chạm miệng.

Lần chỉnh 15 (2026-12-07), Khang, theo cùng phiếu nhận xét. Trước đó `khang-drafts.glb` trên web là bản Nhật dựng ngày 2026-11-29 từ các bản Master cũ (S004 0.2, S005 0.2, S006 0.2) và script chỉ chuyển thẳng tay của Master sang Khang. Phiếu ghi: S005 ngón cái xuyên qua khi nắm, hai tay xuyên nhau khi bắt chéo, đầu chưa nghiêng, mặt không cảm xúc; S006 ngón tay chưa chụm, ngón cái xuyên qua, bàn tay đưa lên miệng chưa tự nhiên, miệng chưa mở, tốc độ nhanh; S004 không có đề xuất. Sau khi sửa:
- S005: nắm tay riêng của Khang, ngón cái vắt qua mặt ngoài các ngón; nắm tay phải không còn lún 4 cm vào vai trái; hai cẳng tay cách nhau ít nhất 7 cm, tay trái vắt ngoài như video; cổ tay gập tối đa 24,5° (trước 72,5°). Đầu cúi, nghiêng về vai trái, quay theo nhịp video; mắt nhắm và miệng cười theo cùng bảng số đo đã dùng cho Linh.
- S006: bốn ngón khép về ngón cái, đầu ngón cái gặp đầu ngón trỏ ở môi; cổ tay gập tối đa 24,4° (trước 53,4°); clip chậm gấp 2 như Linh. Miệng giữ khép như Linh.
- S004: lấy chuyển động từ Master 0.4.1, cách chuyển giữ nguyên.

Sau lần chỉnh 1: nắm tay phải S005 cách mặt ngực Linh 2,5 cm, nắm tay trái 6,5 cm, ở ngực trên (bản trước của Nhật: tay trái chìa 10 đến 14,7 cm, cao tới 1,27 m, cằm ở 1,32 m). Đầu ngón S006 nằm cao hơn đường miệng 0,7 đến 1 cm (bản trước 3,7 cm, ở mũi). Ngón cái S005 gập vắt qua nắm tay.

## Initial repository status

- `feat/task-0011-mien-signs-s004-s006` tại `067252e`, đã push tới `76d2df8`; `067252e` chưa push. Chỉ có `blender/working/signs/Snnn/Snnn_base.blend` ngoài Git.
- `main` tại `a7584a3` chỉ chứa nhánh TASK-0011 tới `5f963b4` (S004 0.4.0, S005 và S006 0.2.0).
- Nhân vật Linh và Khang nằm trên `origin/nhatdoankhanh/task-0023-home-linh` (`b51ce63`), chưa merge vào `main`. Tệp VRM gốc của Linh không có trong repo; rig và lưới lấy từ `assets/exports/signs/staging/S001-vroid.glb`.

## Environment and dependencies

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Blender | 5.2.4 LTS | Dựng S005 0.3.1; nhập GLB Linh để render và đo |
| Node.js | 24.16.0 | Chạy `retarget-sign-drafts.mjs`, `gltf-validator` |
| three.js | 0.187.0 | Từ `node_modules` có sẵn |

## Implemented changes

1. `tools/retarget-sign-drafts.mjs` (script của Nhật):
   - Bỏ qua kênh `weights` của GLB nguồn. Từ TASK-0011 các GLB ký hiệu có khóa 0 cho 6 Morph Target `NMM_`; script cũ dừng ở kênh này.
   - S005 trên Linh: thay phép kéo lùi cố định bằng đặt nắm tay theo mặt ngực thật của Linh. Bảng `LINH_CHEST` đo bằng tia chiếu lên lưới `Body` lúc nghỉ, theo độ cao và bề ngang. Nắm tay phải nằm trong, cách ngực 2,5 cm; nắm tay trái nằm ngoài, cách 6,5 cm, tựa trên cổ tay phải; hai nắm tay hạ 2,5 cm. Khung thời gian theo bản 0.3. Khang giữ nguyên cách cũ.
   - S006 trên Linh: mốc miệng đổi sang số đo trên lưới `Face`: hai môi gặp nhau ở 6,4 cm dưới xương mắt, mặt trước môi 8,7 cm trước xương mắt; điểm đích cách môi 0,7 cm. Khung thời gian chạm theo bản 0.3 (0,82 đến 1,02 giây của clip). Khang giữ nguyên.
2. S005 lên **0.3.1-draft**: thêm `--thumb-pinch R:1.0:3.1 --thumb-pinch L:1.0:3.1` vào lệnh dựng (tùy chọn có từ TASK-0011 cho S006), ngón cái gập vắt qua nắm tay. Phần còn lại giữ nguyên 0.3.0.
3. Tạo lại `assets/exports/signs/staging/linh-drafts.glb` và đồng bộ vào web bằng `npm run sync:technical-assets`.
4. **Lần chỉnh 2**, trong `tools/retarget-sign-drafts.mjs`, chỉ tác động lên Linh; Khang ra tệp trùng từng byte với trước:
   - Mỗi khung hình giải hai tay một lượt không ghi (`solveArm`), sửa, rồi mới ghi keyframe; nhờ vậy sửa được tay này theo vị trí tay kia.
   - S004: ngón cái phải lúc giơ (0,40 đến 1,95 giây của clip) dựng lên theo phương thẳng đứng: đốt bàn ngón quay một nửa, hai đốt ngoài quay hết. Mẫu ngón cái của Master khi sang rig VRoid gập thêm ở khớp gốc vì hướng nghỉ của xương ngón cái hai rig khác nhau.
   - S005: tính khoảng cách hai cẳng tay; nếu dưới 8,5 cm thì đưa cả cánh tay trái ra trước, cổ tay và khuỷu cùng một khoảng, dò bằng chia đôi. Chạy hai lượt: lượt đầu tìm khoảng đẩy từng frame, rồi nới và làm mượt theo thời gian để tay không giật khi bắt đầu hoặc thôi bắt chéo. Thử 6,5 / 7,5 / 8,5 cm, đếm đỉnh tay áo lọt vào nhau trên lưới đã biến dạng: tối đa 5 / 4 / 2; chọn 8,5 cm.
   - S006: trong đoạn chạm miệng, nếu cổ tay gập quá 45° thì xoay bàn tay về phía thẳng cẳng tay và đặt lại cổ tay để đầu ngón vẫn ở môi.
   - Mọi khung hình khác trên Linh: cổ tay gập tối đa 50°, vì tư thế nghỉ chữ A của Master và các đoạn chuyển nhanh khi sang Linh tạo độ gập 56 đến 66°.
   - Video kiểm tra `docs/reports/artifacts/TASK-0031/videos/S00x-linh.mp4`, 30 fps, ba khung cạnh nhau: nửa người nhìn thẳng, nửa người nhìn nghiêng, cận vùng tay.
5. **Lần chỉnh 3**, cũng chỉ tác động lên Linh; Khang vẫn trùng từng byte:
   - Giới hạn cổ tay 25° cho mọi frame, kể cả đoạn chạm miệng S006 và cánh tay trái S005 sau khi đưa ra trước; vòng lặp xoay bàn tay về phía thẳng cẳng tay dừng khi đạt đúng 25°.
   - Bảng thân `LINH_TORSO`: mỗi độ cao có nửa bề ngang, mặt lưng và mặt trước, đo trên đỉnh lưới `Body` gắn với thân, hông, đùi; vùng ngực 1,10 đến 1,20 m đo lại không tính đỉnh áo gắn với xương tay, vì các đỉnh đó đi theo cánh tay và làm bảng rộng hơn thật 3 đến 5 cm.
   - Mỗi frame lấy mẫu 40% dưới của bắp tay, cẳng tay, cổ tay và lòng bàn tay, coi mỗi mẫu là khối cầu bán kính 4 cm (độ dày tay áo đo được 3 đến 4 cm). Hai cách tránh thân: xoay khuỷu quanh trục vai tới cổ tay, tối đa 45°, ưu tiên góc nhỏ và gần frame trước để khuỷu không lật; và đẩy cổ tay ra ngang tối đa 25 cm, dò bằng chia đôi tới khi lấn vào thân không quá 1 cm (mức tay áo tựa vào áo). Khi tay đang tiến tới chỗ chạm, hướng đẩy chuyển dần sang phía trước; bàn tay trái S004 làm nền cho nắm tay phải nên giữ ít nhất 60% hướng ngang.
   - Hai lượt cho mọi ký hiệu trên Linh: lượt đầu tìm góc xoay khuỷu, khoảng đẩy và lưu đường đi cổ tay nguồn; lượt sau dùng các giá trị đã làm mượt trên 7 frame. Đường đi cổ tay nguồn được làm mượt vì bàn tay S006 rơi 45 cm trong 4 frame.
   - S006, tay phải: giữa tư thế buông (cổ tay cao khoảng 0,75 m) và miệng (khoảng 1,29 m), bàn tay giữ cách thân ít nhất 24 cm về phía trước và 10 cm về bên phải ở giữa quãng nâng, giảm dần về hai đầu. Bản gốc dựng với độ sâu tay 0,3 nên bàn tay đi sát mặt phẳng thân; trên áo rộng của Linh, khuỷu bị đẩy bật ngang vai.
   - Khép vòng lặp: trình xem web của nhóm phát lặp mặc định (`LoopRepeat` trong `TechnicalViewer.tsx`). Kiểm tra bằng `loop_check.py` của bộ skill EL4CTEO/blender-skills (commit `e21818b`, ngưỡng 0,5° và 1 mm): ba clip Master lặp liền, ba clip Linh có frame cuối lệch frame đầu, ngón tay S005 lệch tới 87°, cẳng tay S004 14°, ngón tay S006 22°. Nguyên nhân: frame đầu lấy tư thế tại 0,2 giây, frame cuối tại thời lượng trừ 0,2 giây, thêm các khoảng đẩy khác nhau. Sửa: trong 8 frame cuối mỗi kênh chuyển mượt về giá trị frame đầu. Sau khi sửa cả ba clip lặp liền; S004 còn cẳng tay trái đổi tốc độ ở mối nối, 1° lên 4,9° mỗi frame.
   - Ảnh `S00x-linh.png` làm lại: 8 frame mỗi ký hiệu, hai hàng toàn thân (thẳng, nghiêng) và hai hàng cận hai cánh tay từ vai (thẳng, nghiêng). Video làm lại cùng định dạng lần 2. Số đo ở `linh-review-3.json`.

6. **Lần chỉnh 4**, chỉ S004 trên Linh; S001, S005, S006 và Khang trùng từng byte với trước:
   - Tư thế nghỉ `S004_REST` = cổ tay cách giữa người 0,24 m, cao 0,78 m, ra trước 0,12 m. Giữ tới 0,15 giây, nhường dần cho chuyển động nguồn tới 0,45 giây (`S004_REST_IN`); quay lại từ 1,85 tới 2,35 giây (`S004_REST_OUT`). Trong tư thế nghỉ, khuỷu hướng về sau và hơi ra ngoài, cổ tay gập tối đa 8°; lực đẩy ra ngang và góc xoay khuỷu giảm theo cùng tỷ lệ.
   - Thử vị trí cổ tay (cách giữa người, cao, ra trước): (0,17; 0,75; 0,05), (0,20; 0,76; 0,06), (0,22; 0,77; 0,06), (0,20; 0,76; 0,10), (0,25; 0,77; 0,06), (0,24; 0,78; 0,12). Đỉnh cẳng tay lọt vào thân ở frame 0 theo thứ tự: 97, 73, 33, 65, 12, 9. Chọn phương án cuối.
   - Thử mốc quay về nghỉ 1,75 / 1,85 / 1,95 / 1,80 / 1,85 đến 2,05 / 2,15 / 2,25 / 2,30 / 2,35 giây; chọn 1,85 đến 2,35 vì cân bằng giữa độ lấn khi hạ tay và tốc độ quay cẳng tay.

7. **Lần chỉnh 5**, chỉ S004 trên Linh; S001, S005, S006 và Khang trùng từng byte với trước:
   - Bắp tay: xoay quanh trục của nó sao cho khớp khuỷu gập đúng trong mặt phẳng vai, khuỷu, cổ tay; trục gập lúc nghỉ lấy theo khuỷu hướng về sau (`hingeRest`, `hingeRoll`). Vị trí khuỷu và cổ tay không đổi.
   - Ngón cái giơ: hướng đích là trục cạnh bàn tay, từ gốc ngón út sang gốc ngón trỏ, thay cho phương thẳng đứng của thế giới. Đốt bàn quay 0,5 (`THUMB_UP_SHARE`); hai đốt ngoài hướng vào giữa trục cạnh bàn tay và đốt bàn (`THUMB_PHALANX_FOLLOW` 0,5). Thử (đốt bàn, đốt ngoài theo đốt bàn) = (1; 0), (0,8; 0), (0,5; 0,5), (0,7; 0,3), (0,4; 0,6): quay hết đốt bàn làm ngón cái đứng xa nắm tay và căng màng giữa ngón cái và ngón trỏ; ba tổ hợp sau gần giống nhau, chọn tổ hợp giữa.
   - Ảnh cận mới `S004-linh-vai-ngon-cai.png`: vai ở khung 0, 30, 62 và ngón cái ở khung 16, 30, 45.

8. **Lần chỉnh 6**, chỉ S004 trên Linh; S001, S005, S006 và Khang trùng từng byte với trước:
   - Ngón cái ngắn lại: khớp đầu ngón cái dời về phía khớp giữa 30% (`THUMB_SHORTEN`), khớp giữa dời về phía gốc 15%, bằng kênh dịch chuyển của hai xương này trong cả clip và cả hai tay; độ dày ngón giữ nguyên. Thử 0, 0,25, 0,4.
   - Ngón cái không gập ra sau: đo trong mặt phẳng cạnh bàn tay và chiều dài bàn tay, mỗi đốt ngón cái khi giơ phải ngả về phía đốt ngón tay hơn đốt trước ít nhất 3° (`THUMB_MIN_FLEX`); áp dụng đủ ngay khi ngón cái bắt đầu giơ.
   - Khuỷu phải gập tối thiểu 15° lúc nghỉ, tăng dần tới 90° từ 0,30 đến 0,60 giây và giảm về 15° từ 1,75 đến 2,10 giây (`S004_ELBOW_*`); nếu cổ tay đích quá xa vai thì kéo về theo đường vai tới cổ tay, cả sau bước đẩy tay ra ngang.

9. **Lần chỉnh 7**, S005 trên Linh; S001, S004, S006 và Khang trùng từng byte với trước:
   - Gom các chỉnh riêng cho Linh vào bảng `LINH_STYLES` theo ký hiệu (S004 giữ nguyên giá trị cũ). S005: tư thế nghỉ như S004, giữ tới 0,30 giây, nhường dần tới 0,65 giây, quay lại từ 2,20 tới 2,65 giây; cả hai khuỷu gập tối thiểu 15° lúc nghỉ và 90° khi ký (tăng từ 0,40 đến 0,75 giây, giảm từ 2,05 đến 2,45 giây); bắp tay xoay theo mặt phẳng khuỷu; ngón cái ngắn lại như S004.
   - Pha ôm: khuỷu hướng tới vị trí đích cách giữa người 0,17 m, thấp hơn vai 0,24 m, ra trước 0,08 m, tay ngoài (trái) ra trước thêm 0,05 m (`crossElbow`, `outerAhead`); góc xoay khuỷu tránh thân nhường cho vị trí đích trong pha ôm. Nắm tay không hạ thêm (`fistDrop` 0); nắm tay trong cách mặt ngực 4,5 cm, nắm tay ngoài 8,5 cm (`chestGap`).
   - Thử: hạ nắm tay 2,5 / 5 / 8 / 11 cm với gợi ý khuỷu hướng xuống (khuỷu chỉ hạ 1 cm, cẳng tay vẫn gần ngang); đặt đích khuỷu (0,17; 0,22; 0,07), (0,15; 0,24; 0,05), (0,14; 0,25; 0,04), (0,13; 0,25; 0,06): cẳng tay dốc 18 / 29 / 40 / 46°; với (0,14; 0,25; 0,04) cẳng tay phải đè vào ngực áo 122 đỉnh sâu 3,5 cm; nới khoảng cách ngực 4,5 / 6 / 7,5 cm: 38 / 12 / 7 đỉnh, nhưng tay ngoài chìa ra trước nhiều hơn. Chọn 4,5 cm.

10. **Lần chỉnh 8**, cả ba ký hiệu trên Linh; S001 và Khang trùng từng byte với trước:
   - Ngón tay xoay thêm đúng phần bàn tay Linh bị xoay khác bàn tay nguồn, nên luôn giữ đúng vị trí so với lòng bàn tay.
   - Độ xoắn giữa cẳng tay và bàn tay quanh trục cẳng tay chuyển hết sang cẳng tay (`FOREARM_TWIST` 1); cổ tay chỉ còn gập. Thử 0,7: độ lấn cẳng tay gần như không đổi.
   - Dáng tay riêng của Linh (`handshape`): mỗi đốt ngón gập quanh trục quay đốt về phía lòng bàn tay, tính từ hình học lúc nghỉ của Linh. Thả lỏng: 12° / 22° / 12°; nắm tay: 85° / 100° / 65°; ngón cái khi nắm nhắm vào giữa đốt giữa ngón trỏ và ngón giữa, cách mặt ngón 1,2 cm. S004 và S005 dùng tay thả lỏng ở tư thế nghỉ; S005 dùng nắm tay của Linh trong suốt phần ký.
   - Ảnh cận mới `ban-tay-linh.png`; ảnh và video ba ký hiệu làm lại.

11. **Lần chỉnh 9**, S006 trên Linh; S001, S004 và Khang trùng từng byte với trước:
   - `LINH_STYLES.S006`: tư thế nghỉ như S004, tay trái nghỉ suốt clip (`alwaysRest`), tay phải nghỉ tới 0,25 giây và quay lại từ 1,17 đến 1,45 giây; khuỷu phải gập tối thiểu 100° khi ký (tăng từ 0,30 đến 0,60 giây, giảm từ 1,10 đến 1,35 giây); bắp tay xoay theo mặt phẳng khuỷu; ngón cái ngắn lại như S004 và S005; tay thả lỏng lúc nghỉ.
   - Khuỷu phải hướng tới vị trí đích ra ngoài vai 0,08 m, thấp hơn vai 0,22 m, lùi sau thân 0,05 m khi bàn tay còn thấp và ra trước 0,14 m khi bàn tay tới miệng (`liftElbow`), đổi theo độ cao cổ tay từ 0,95 đến 1,25 m. Đích cố định ra trước 0,14 m cho dáng chống hông ở pha nâng, vì khi cẳng tay chĩa ra trước ở ngang bụng, khuỷu phải lùi sau thân.
   - Hướng khuỷu quay dần theo góc thay cho pha trộn tuyến tính, và giảm dần khi đích nằm gần đường vai tới cổ tay; trước đó cẳng tay quay 74° giữa hai frame ở frame 16. Hai sửa đổi này dùng chung cho pha bắt chéo của S005; số đo S005 không đổi.
   - Pha nâng: bàn tay giữ cách đường giữa người ít nhất 0,18 m ngay khi rời tư thế nghỉ (`LIFT_ARC_SIDE`), cách thân về phía trước tối thiểu 0,36 m ở giữa quãng nâng (`LIFT_ARC_FORWARD`), mức bắt đầu tính từ cổ tay cao 0,70 m.
   - Thử khuỷu đích ra ngoài vai 0,06 / 0,08 / 0,11 m và các mốc thời gian 0,15 đến 0,40 / 0,25 đến 0,50 / 0,30 đến 0,60 giây; cách thân về trước 0,24 / 0,30 / 0,36 m: cẳng tay lấn thân tối đa 62 / 58 / 46 đỉnh.

12. **Lần chỉnh 10**, S006 trên Linh; S001, S004, S005 và Khang trùng từng byte với trước:
   - Dáng tay chụm của Linh (`handshape`, `bunch`): mỗi đốt ngón gập 45° / 60° / 30° (`BUNCH_CURL`); ngón trỏ, áp út, út xoay quanh pháp tuyến lòng bàn tay về phía ngón giữa 10° / 10° / 20° (`BUNCH_GATHER`), trục xoay tính từ hình học lúc nghỉ của Linh; ngón cái nhắm vào điểm giữa đầu ngón trỏ và ngón giữa. Khi tay chụm, ngón cái được xếp sau các ngón để nhắm theo vị trí đầu ngón của chính frame đó.
   - S006 tay phải dùng dáng chụm suốt phần ký, tay thả lỏng lúc nghỉ.
   - Thử 40 / 50 / 25 với khép 8 / 8 / 16, 45 / 60 / 30 với 10 / 10 / 20, 50 / 65 / 35 với 12 / 12 / 24: mức đầu đầu ngón còn xòe, mức cuối ngón út chồng lên ngón áp út; chọn mức giữa.
   - Ảnh cận mới `S006-ban-tay-chum.png`.

13. **Lần chỉnh 11**, S006 trên Linh; S001, S004, S005 và Khang trùng từng byte với trước:
   - Xương vai phải (`J_Bip_R_Shoulder`, kênh mới) xoay để khớp vai hạ 5 cm và lùi 3 cm khi bàn tay ở miệng (`shoulderDrop`), trọng số theo hướng khuỷu và độ cao cổ tay. Thử 0 / 3 và 2 / 5 và 3 cm: khuỷu gập tối đa 139° / 134° / 132°.
   - Thử chia độ xoắn cẳng tay 0,7 và 0,5 cho xương cẳng tay: khuỷu nhọn và vặn hơn, cổ tay ở frame 17 bị thắt; giữ 1,0.
   - Pha cằm (`chin`): sau môi, đầu ngón trượt xuống 3,5 cm từ 0,92 đến 1,02 giây và giữ tới khi nhả từ 1,10 đến 1,45 giây; tư thế nghỉ quay lại từ 1,30 đến 1,58 giây, khuỷu giảm gập từ 1,20 đến 1,50 giây. Thử nhả 1,12 đến 1,27 giây: cẳng tay quay 52° giữa hai frame; 1,08 đến 1,40: 29°; 1,10 đến 1,45: 25°.
   - Ảnh cận mới `S006-khuyu-tay.png`.

14. **Lần chỉnh 12**, S006 trên Linh; S001, S004, S005 và Khang trùng từng byte với trước:
   - `LINH_STYLES.S006.wristLimit` 5°: dùng cho vòng chỉnh cổ tay lúc chạm môi và cằm, cho các frame còn lại và cho tư thế nghỉ (thay cho 25° và 8°). Vòng xoay bàn tay về phía đường cẳng tay chạy tối đa 40 lần lúc chạm miệng và 30 lần ở các frame khác để hội tụ; S004 và S005 giữ số lần cũ.
   - Ảnh `S006-linh.png`, `S006-ban-tay-chum.png`, `S006-khuyu-tay.png` và video S006 làm lại.

15. **Lần chỉnh 13**, S005 trên Linh; S001, S004, S006 và Khang trùng từng byte với trước:
   - Bảng `S005_FACE_POSTURE`: đo từ `S005.raw.json` (điểm mốc MediaPipe của W03373B), làm mượt 7 frame, lấy mỗi 0,1 giây của clip, giờ video bằng giờ clip cộng 0,7 giây. Mỗi dòng gồm góc cúi, nghiêng về vai trái và quay sang trái của đầu, tính từ hệ trục lưới mặt 3D so với tư thế trước 1,0 giây; mức nhắm mắt từ `eyeBlink` và `eyeSquint`; mức cười từ `mouthSmile`; độ nhô vai và độ khép đường vai theo phần trăm bề ngang vai; độ lệch đường vai. Bảng ghi thẳng trong công cụ nên dựng lại không cần tệp ngoài repo. Đọc giữa các mốc bằng đường cong Catmull-Rom.
   - `LINH_STYLES.S005.posture`: mỗi frame, sau khi đã giải và ghi khóa hai tay trên thân đứng thẳng, ghi thêm khóa cho `J_Bip_C_Spine` (thân nghiêng về trái), `J_Bip_C_Chest` và `J_Bip_C_UpperChest` (gánh 20% góc cúi), `J_Bip_C_Neck` và `J_Bip_C_Head` (phần còn lại của góc cúi, góc nghiêng và góc quay chia 45/55 và 40/60), `J_Bip_L_Shoulder` và `J_Bip_R_Shoulder` (khớp vai nhô lên 0,5 lần và ra trước 0,8 lần số đo, tính theo bề ngang vai Linh). Khóa tay nằm trong hệ của xương cha nên cả hai tay đi theo thân như một khối, nắm tay vẫn nằm đúng chỗ trên ngực. Khi xoay xương vai, bắp tay được xoay bù để cánh tay chỉ tịnh tiến theo khớp vai; nếu không, hai nắm tay bắt chéo quay quanh khớp ức đòn và lệch vài cm, tay áo chạm nhau.
   - Kênh morph `weights` cho nút `Face`: `Fcl_EYE_Joy` theo mức nhắm mắt, mắt nhắm cong như cười và ở mức 0,5 thành mắt híp; `Fcl_MTH_Fun` theo mức cười, cười mím môi. Nụ cười mờ dần từ 2,2 đến 2,75 giây để khớp vòng lặp. Morph lông mày bị tóc mái che gần hết nên không dùng.
   - `bowScale` 0,75: thử 1,0 / 0,75 / 0,6; ở 1,0 tóc mái che mắt và miệng, ở 0,6 dáng cúi quá nhẹ. Đặt `S005_BOW_SCALE=1` để bám đủ góc video.
   - Khép vòng lặp và ghi tệp nhận kênh `weights`: mỗi frame 57 số, accessor `SCALAR` không có `min`, `max`.
   - Ảnh mới `S005-linh-mat-dang.png`, video mới `videos/S005-linh-mat.mp4` có khung cận mặt; video `S005-linh.mp4` làm lại với kênh mặt.

16. **Lần chỉnh 14**, Linh; S001, S004, S005 trùng từng kênh với trước, Khang trùng từng byte:
   - `lightLinhSkin`: với vật liệu `N00_000_00_Body_00_SKIN` của Linh, bỏ `KHR_materials_unlit`, đặt `baseColorFactor` theo `SKIN_TINT` [1; 0,9; 0,82] và cộng lại 35% màu gốc bằng `emissiveTexture` trỏ vào texture màu, `emissiveFactor` bằng `SKIN_TINT` nhân 0,35. Texture phát sáng cũ của Linh toàn màu đen nên không mất gì. Thử trên trình duyệt với cùng đèn, nền và cách xuất màu của `TechnicalViewer`: cho cả da mặt nhận ánh sáng làm mặt xám xanh; cho cả quần áo nhận ánh sáng làm tay áo chói và toàn thân ngả xám; tông ấm hơn [0,97; 0,84; 0,74] làm tay sẫm lệch hẳn với mặt.
   - `LINH_STYLES.S006.timeScale` 2: chỉ giãn mốc thời gian các khóa, giá trị khóa giữ nguyên nên mọi số đo cổ tay, lấn thân và điểm chạm của lần chỉnh 12 vẫn đúng.
   - Đổi tên S005: `blender/working/signs/S005/sign.json` (`display_name`, `gloss`, `reference_notes`), nhãn trong `SignAnimationPreviewPage.tsx`.
   - Ảnh mới `linh-da-anh-sang.png`: trước và sau, ba ký hiệu, chụp bằng three.js trong Chrome; video `S006-linh.mp4` làm lại theo thời lượng mới.

17. **Lần chỉnh 15**, Khang; Linh trùng từng byte với lần chỉnh 14, Khang S001 và S004 trùng từng kênh với script trước lần chỉnh:
   - `KHANG_STYLES` cho S005 và S006; S004 không có kiểu riêng. `bodyProxy` giữ các phần đo riêng trên thân Linh (lấn thân, xoay khuỷu, nắm tay áp ngực theo bảng ngực Linh) chỉ cho Linh.
   - Dáng tay của Linh dùng chung cho Khang: nắm tay S005 và bàn tay chụm S006 phủ lên ngón tay nguồn trong `shapeIn` đến `shapeOut`; ngón tay đi theo bàn tay đã chỉnh (`follow`); giới hạn gập cổ tay 25°; vòng lặp khép liền. Gốc ngón tay của Khang treo vào gốc rig chứ không vào cổ tay, nên `handshape` dùng khung cha lúc nghỉ tính theo cổ tay (`rootRel`).
   - Xoắn cẳng tay: Khang có xương xoắn `DEF-Forearm_2`; cẳng tay nhận một nửa phần xoắn giữa cẳng tay và bàn tay, xương xoắn nhận nửa còn lại.
   - `thumbArc`: ngón cái Khang dài hơn Linh, nhắm cả ba đốt vào một điểm thì đầu ngón cái đâm xuyên qua nắm tay và vượt quá đầu ngón khi chụm. Ba đốt nay cong đều theo một cung, phần lồi hướng ra ngoài bàn tay, để đầu ngón cái nằm đúng điểm đích: mặt ngoài đốt giữa ngón giữa cách 2 cm khi nắm, giữa đầu ngón trỏ và ngón giữa khi chụm.
   - S006 `bunchGather` 0/25/0/25/45°: bàn tay Khang rộng, mức khép của Linh (10/0/10/20°) để ngón áp út và ngón út xếp tầng dưới ngón trỏ. Thử 18/18/35° và 25/25/45°.
   - S005 `KHANG_CHEST`: mặt trước áo Khang lúc nghỉ, lấy đỉnh xa nhất về phía trước của lưới thân và áo quanh mỗi điểm lưới. Nắm tay hạ 3 cm (`fistDrop`) và tâm nắm tay cách mặt áo ít nhất 2 cm (`chestGap`). Thử áp cả hai nắm tay sát ngực như Linh (hạ 8 cm, khuỷu hướng xuống): tay trái bị đẩy ra trước 8,5 cm để hai cẳng tay không chạm, thành dáng thủ thế; thử `chestGap` 4,5 / 3 / 2 cm: tay trái ra trước 8,5 / 6,7 / 5,3 cm. Hướng khuỷu ra ngoài nay lấy theo phía của vai (`Math.sign(x)`), vì bên trái của Khang là +x.
   - `recordHeadFace`: Khang không có morph mặt, cổ, đầu và mọi xương mặt treo thẳng vào gốc rig. Cổ và đầu xoay quanh khớp của chúng (45% và 55% góc cúi, 40% và 60% góc nghiêng và quay, góc cúi 75% như Linh) và mang theo mọi xương có trọng số ở vùng đầu, cùng hai lưới răng và hai lưới lợi không gắn xương. Mí trên xoay quanh tâm nhãn cầu 46° khi mắt nhắm hẳn, mí dưới lên 10° cộng 6° theo nụ cười, chia theo vị trí xương dọc mí; khóe miệng nâng 7 mm, ra ngoài 3 mm, lùi 3 mm, các xương môi cạnh khóe theo 50 đến 80%, má nâng 3 mm. Thân và vai không đổi vì cánh tay Khang không treo vào cột sống.
   - `assets/exports/signs/staging/khang-drafts.glb` thay bản của Nhật; ảnh mới `S005-khang-truoc-sau.png`, `S006-khang-truoc-sau.png`, `khang-can-truoc-sau.png`.

## Created and modified files

- Sửa: `tools/retarget-sign-drafts.mjs`, `assets/exports/signs/staging/linh-drafts.glb`; lần chỉnh 14 thêm `blender/working/signs/S005/sign.json`, `apps/web/src/features/technical/SignAnimationPreviewPage.tsx`, `docs/reports/artifacts/TASK-0031/linh-da-anh-sang.png`
- Sửa S005: `blender/working/signs/S005/S005.blend`, `sign.json`, `evidence/{retarget,blender-validation,glb-export}.json`, `previews/*`, `assets/exports/signs/S005.glb`, `docs/reports/artifacts/TASK-0011/S005-{glb-validation,threejs-node-playback}.json`
- Mới: báo cáo này, `docs/reports/artifacts/TASK-0031/{S004-linh,S005-linh,S006-linh,S004-linh-vai-ngon-cai,ban-tay-linh,S006-ban-tay-chum,S006-khuyu-tay,S005-linh-mat-dang}.png`, `linh-measurements.json`, `linh-review-2.json`, `linh-review-3.json`, `loop-check.json`, `videos/S00x-linh.mp4`, `videos/S005-linh-mat.mp4`
- Lần chỉnh 15 sửa `tools/retarget-sign-drafts.mjs`, `assets/exports/signs/staging/khang-drafts.glb`; thêm `docs/reports/artifacts/TASK-0031/{S005-khang-truoc-sau,S006-khang-truoc-sau,khang-can-truoc-sau}.png`
- Không đổi: các tệp S001; giao diện web chỉ đổi nhãn S005 ở lần chỉnh 14
- Gộp từ TASK-0011: toàn bộ thay đổi của nhánh `feat/task-0011-mien-signs-s004-s006` tới `067252e`

## Commands actually executed

```text
git fetch --all --prune
git switch -c feat/task-0031-mien-linh-signs origin/nhatdoankhanh/task-0023-home-linh
git merge --no-ff feat/task-0011-mien-signs-s004-s006

%B% -b blender/working/signs/S005/S005_base.blend --python blender/scripts/retarget_landmarks_to_sign.py -- --raw %RAW%/S005.raw.json --sign-id S005 --start 1.0 --end 3.1 --handshape L:fist --handshape R:fist --body-contact R:1.55:2.8:1.5 --body-contact L:1.62:2.8:1.5 --body-follow --body-hand-up 0.6 --body-protract 20 --head-weight 1.0 --thumb-pinch R:1.0:3.1 --thumb-pinch L:1.0:3.1 --output-blend blender/working/signs/S005/S005.blend --report blender/working/signs/S005/evidence/retarget.json
%B% -b blender/working/signs/S005/S005.blend --python blender/scripts/validate_sign_animation.py -- --sign-id S005 --expected-clip S005_MAIN --output blender/working/signs/S005/evidence/blender-validation.json
%B% -b blender/working/signs/S005/S005.blend --python blender/scripts/export_sign_animation.py -- --clip S005_MAIN --output assets/exports/signs/S005.glb --report blender/working/signs/S005/evidence/glb-export.json
node tools/validate-sign-package.mjs --report docs/reports/artifacts/TASK-0011/S005-glb-validation.json --pilot-glb assets/exports/signs/S005.glb --pilot-clip S005_MAIN
%B% -b blender/working/signs/S005/S005.blend --python blender/scripts/render_sign_review.py -- ... (như TASK-0011)

node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>
copy <thư mục tạm>/linh-drafts.glb assets/exports/signs/staging/linh-drafts.glb
npm run sync:technical-assets
npm run sync:technical-assets:check
node -e "<gltf-validator validateBytes trên linh-drafts.glb>"

# Đo và render Linh, script ngoài repo: nhập linh-drafts.glb vào Blender, chiếu tia lên lưới Body và Face lúc nghỉ,
# lấy vị trí xương tay theo từng frame, render Workbench góc thẳng, góc nghiêng và cận
%B% -b --python <linh_render.py> -- assets/exports/signs/staging/linh-drafts.glb S00x_MAIN <thư mục> [xương] <frames>
%B% -b --python <linh_track.py> -- assets/exports/signs/staging/linh-drafts.glb S00x_MAIN <json>

# Lần chỉnh 3, script ngoài repo
%B% -b --python <linh_pen2.py> -- <glb> S00x_MAIN <json> 1      # đỉnh tay áo lọt vào lưới thân, từng frame
%B% -b --python <linh_diag.py> -- <glb> S00x_MAIN <json>        # độ gập cổ tay, khoảng cách hai cẳng tay
%B% -b --python <linh_smooth.py> -- <glb> S00x_MAIN             # góc quay lớn nhất giữa hai frame
%B% -b --python <linh_torso2.py> -- <glb> <ngưỡng>               # đo lại bề ngang thân
%B% -b --python <linh_video.py> -- <glb> S00x_MAIN J_Bip_C_Chest docs/reports/artifacts/TASK-0031/videos/S00x-linh.mp4
cmp <thư mục tạm>/khang-drafts.glb <khang-drafts.glb trước khi đổi script>

# Kiểm tra vòng lặp bằng skill blender-animation (EL4CTEO/blender-skills e21818b, cài vào ~/.claude/skills, ngoài repo)
BLENDER_EXE=<blender 5.2.4> python ~/.claude/skills/blender-core/scripts/run_in_blender.py ~/.claude/skills/blender-core/scripts/env_report.py
%B% -b --python <glb_to_blend.py> -- <glb> <blend>              # nhập GLB ở 30 fps rồi lưu .blend
python ~/.claude/skills/blender-core/scripts/run_in_blender.py --blend <blend> ~/.claude/skills/blender-animation/scripts/loop_check.py -- --object Armature --action S00x_MAIN

# Lần chỉnh 15
node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>   # Linh trùng từng byte với lần chỉnh 14
KHANG_BUNCH_GATHER=<0,18,0,18,35 | 0,25,0,25,45> node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>
KHANG_CHEST_GAP=<0.045 | 0.03 | 0.02> node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>
cp <thư mục tạm>/khang-drafts.glb assets/exports/signs/staging/khang-drafts.glb
npm run sync:technical-assets && npm run sync:technical-assets:check
node -e "<gltf-validator validateBytes>" assets/exports/signs/staging/khang-drafts.glb
python ~/.claude/skills/blender-core/scripts/run_in_blender.py --blend <khang.blend> ~/.claude/skills/blender-animation/scripts/loop_check.py -- --object RIG-Snow --action <S005_MAIN | S006_MAIN>
# Script ngoài repo
node <khchest.mjs> assets/exports/signs/staging/S001-snow.glb      # mặt trước áo Khang theo chiều cao và chiều ngang
node <kpos.mjs> <glb> <S005 | S006> <các thời điểm> <các xương>     # vị trí xương khi phát bằng three.js
node <cmpclips.mjs> <glb mới> <glb cũ>                              # so từng clip
node <shoot.mjs> ... view2.html?glb=...&clip=...&t=...&f=1&cam=x,y,z,khoảng cách,góc quay,góc ngẩng
npx vite --host 127.0.0.1 --port 5179                                # trang xem trước ký hiệu, apps/web
node <webshot.mjs> http://127.0.0.1:5179 <thư mục> <jobs.json>      # chọn ký hiệu, nhân vật, dừng, tua, chụp khung xem

# Lần chỉnh 14, script ngoài repo
node <matpatch.mjs> <glb> <glb thử> <vật liệu cho nhận ánh sáng>     # các phương án vật liệu
node <serve.mjs> 8765 <repo> <thư mục trang thử>                      # trang three.js cùng đèn và nền như TechnicalViewer
node <shoot.mjs> <thư mục> 420x520 <tên=url ...>                       # Chrome không giao diện qua DevTools, chụp khi trang vẽ xong
S006_TIME_SCALE=2 node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>

# Lần chỉnh 13, script ngoài repo
python <đọc S005.raw.json: hệ trục lưới mặt, eyeBlink, eyeSquint, mouthSmile, điểm vai; làm mượt 7 frame>
%B% -b --python <morph_test.py> -- assets/exports/signs/staging/S001-vroid.glb <thư mục> <tên=morph:mức ...>
S005_BOW_SCALE=<1 | 0.75 | 0.6> node tools/retarget-sign-drafts.mjs assets/exports/signs <thư mục tạm>
%B% -b --python <render_face2.py> -- <glb> S005_MAIN <thư mục> 0 ... 84    # thẳng, nghiêng, cận mặt; gắn cả slot KEY của action
%B% -b --python <chin_gap.py> -- <glb> S005_MAIN 18 72                    # khoảng cách nhỏ nhất từ lưới mặt và tóc tới tay
node <play_linh.mjs> <repo> apps/web/public/models/technical/linh-drafts.glb # GLTFLoader và AnimationMixer phát kênh morph
%B% -b --python <linh_video.py> -- <glb> S005_MAIN J_Bip_C_Head docs/reports/artifacts/TASK-0031/videos/S005-linh-mat.mp4
```

## Test matrix

| Check | Evidence | Status |
|---|---|---|
| S005 0.3.1: bộ kiểm tra Blender 14 mục, xuất GLB, Khronos 0 lỗi 0 cảnh báo, three.js phát đúng clip, `NMM_` bằng 0 | `S005/evidence/*`, `artifacts/TASK-0011/S005-*.json` | PASS |
| S005 0.3.1 độ gập cổ tay tối đa 63,9° / 63,4°, độ thay đổi tốc độ góc lớn nhất 6,2° (bằng 0.3.0) | `measure_hand_contact.py`, ngoài repo | PASS |
| `linh-drafts.glb`: Khronos 0 lỗi, 8 cảnh báo, đủ 4 clip; cùng loại cảnh báo với bản trước của Nhật | `gltf-validator` | PASS |
| Đồng bộ GLB vào web | `npm run sync:technical-assets:check` | PASS |
| Linh S005: nắm tay phải cách ngực 2,5 cm, trái 6,5 cm, cao 1,18 / 1,22 đến 1,24 m (cằm 1,32 m) | `artifacts/TASK-0031/linh-measurements.json` | PASS |
| Linh S006: đầu ngón cao hơn đường miệng 0,7 đến 1,1 cm trong đoạn chạm (frame 24 đến 30) | `linh-measurements.json` | PASS |
| Xem bằng mắt ba ký hiệu trên Linh, góc thẳng, góc nghiêng, cận | `artifacts/TASK-0031/S00x-linh.png` | PASS |
| Lần chỉnh 2, S004: khớp gốc ngón cái phải lúc giơ 37° (trước 54°) | `artifacts/TASK-0031/linh-review-2.json` | PASS |
| Lần chỉnh 2, S005: trục hai cẳng tay cách nhau tối thiểu 8,5 cm; đỉnh tay áo trái lọt vào tay phải 0 đến 2 ở 14 frame đo (trước 44 đến 68) | `linh-review-2.json` | PASS |
| Lần chỉnh 2, S006: cổ tay phải gập tối đa 45° (trước 71,5°), đầu ngón vẫn ở môi | `linh-review-2.json`, video | PASS |
| Lần chỉnh 2, cổ tay mọi frame trên Linh tối đa 52° | `linh-review-2.json` | PASS |
| Lần chỉnh 2, S005 độ đổi tốc độ cổ tay lớn nhất 4,5 cm/frame (trước khi làm mượt khoảng đẩy 8,4) | đo ngoài repo | PASS |
| Lần chỉnh 3, cổ tay gập tối đa: S004 24,6°, S005 24,5°, S006 24,6° (đo lại trong Blender) | `linh-review-3.json` | PASS |
| Lần chỉnh 3, S006 đỉnh lọt vào thân mỗi frame, trung vị: bắp tay 86 → 24, cẳng tay 178 → 0 | `linh-review-3.json` | PASS |
| Lần chỉnh 3, S005 trung vị: bắp tay 55 → 9, cẳng tay 71 → 7; hai cẳng tay cách nhau tối thiểu 7,6 cm | `linh-review-3.json` | PASS |
| Lần chỉnh 3, S004 trung vị cẳng tay 19 → 0; lúc hai tay chạm nhau (frame 22 đến 29) cẳng tay trái lấn tối đa 0,8 cm, riêng frame 21 và 57 có 13 đến 15 đỉnh sâu tới 5,3 cm | `linh-review-3.json` | PASS |
| Lần chỉnh 3, S004 pha chuyển frame 12 đến 17 và 57 đến 60: bắp tay còn 40 đến 77 đỉnh lọt vào thân, sâu 3 đến 6 cm | `linh-review-3.json` | FAIL, xem Known issues |
| Lần chỉnh 4, S004: bắp tay tối đa 77 → 63 đỉnh; pha hạ tay 57 đỉnh; cẳng tay tối đa 17 đỉnh (vòng 3: 15); cẳng tay quay tối đa giữa hai frame 34° → 27° | đo ngoài repo | FAIL một phần, xem Known issues |
| Lần chỉnh 4, S004: cổ tay tối đa 24,6°; khoảng cách hai bàn tay frame 19 đến 52 trùng vòng 3 | đo ngoài repo | PASS |
| Lần chỉnh 4, S004 lặp liền, không bước nhảy, không đổi tốc độ ở mối nối | `loop-check.json` mục `linh_S004_after_rest` | PASS |
| Lần chỉnh 5, S004: khớp gốc ngón cái phải ở khung 30: 36,6° → 17°; đường may vai áo không còn xoắn ở khung 0, 62, 70 | `linh_diag.py`, `S004-linh-vai-ngon-cai.png` | PASS |
| Lần chỉnh 5, S004: cổ tay tối đa 24,6°; khoảng cách hai bàn tay frame 19 đến 52 lệch tối đa 1 mm so với lần 4; vẫn lặp liền | đo ngoài repo, `loop-check.json` | PASS |
| Lần chỉnh 5, S004: bắp tay lọt vào thân tối đa 65 đỉnh (lần 4: 63), cẳng tay 18 (17) | đo ngoài repo | Không đổi đáng kể |
| Lần chỉnh 6, S004: ngón cái không ưỡn ra sau ở mọi frame đang giơ (góc ngả tăng dần qua từng đốt) | log của công cụ, `S004-linh-vai-ngon-cai.png` | PASS |
| Lần chỉnh 6, S004: khuỷu phải gập dần từ frame 10, không còn bước nhảy 7° → 95° | log của công cụ | PASS |
| Lần chỉnh 14: da thân Linh có sáng tối trong three.js, ngón tay và kẽ ngón tách rõ ở S004 (nắm tay và lòng bàn tay), S005 (nắm tay trên ngực), S006 (ngón chụm ở miệng); mặt giữ như cũ | `linh-da-anh-sang.png`, Chrome headless với `swiftshader` | PASS |
| Lần chỉnh 14: S006 trên Linh dài 3,27 giây, mốc thời gian đúng gấp 2 lần, giá trị mọi khóa trùng bản trước; lặp liền, không bước nhảy | so sánh kênh, `loop_check.py` (99 frame) | PASS |
| Lần chỉnh 14: Khronos 0 lỗi, 8 cảnh báo cùng loại; S001, S004, S005 trùng từng kênh, Khang trùng từng byte; đồng bộ web; `validate:data`; 8 kiểm thử Node | `gltf-validator`, `cmp`, `sync:technical-assets:check`, `node --test` | PASS |
| Lần chỉnh 14: xem trên trang web của nhóm | sau `npm install` ngày 2026-12-07, trang `/technical-sign-preview` chạy bằng Vite, Chrome headless; Linh S005 hiện "Thương yêu", thanh thời gian S006 3,3 giây (bản trước 1,6 giây) | PASS |
| Lần chỉnh 15: Khang S005 cổ tay gập tối đa 24,5° (trước 72,5°), hai cẳng tay cách nhau ít nhất 7,0 cm, tay trái ra trước tối đa 5,3 cm; S006 cổ tay tối đa 24,4° (trước 53,4°), 3,27 giây | log của `retarget-sign-drafts.mjs` | PASS |
| Lần chỉnh 15: nắm tay S005 gọn, ngón cái vắt qua các ngón, nắm tay phải không lún vào vai; S006 bốn ngón khép về ngón cái ở môi; S005 đầu cúi, nghiêng, mắt nhắm, cười; răng và lợi theo đầu; cằm cách nắm tay khoảng 5 cm lúc cúi sâu nhất | `khang-can-truoc-sau.png`, ảnh nhiều góc ngoài repo | PASS |
| Lần chỉnh 15: Khronos 0 lỗi, 11 cảnh báo cùng loại với bản của Nhật; Linh trùng từng byte; Khang S001, S004 trùng từng kênh với script trước lần chỉnh; đồng bộ web; `validate:data`; 8 kiểm thử Node; 10 kiểm thử web | `gltf-validator`, `sha256sum`, `cmpclips.mjs`, `sync:technical-assets:check`, `node --test`, `npm run test --workspace @hci-sign/web` | PASS |
| Lần chỉnh 15: Khang S005 (85 frame) và S006 (99 frame) lặp liền, không bước nhảy, không khựng | `loop_check.py` trên `RIG-Snow` | PASS |
| Lần chỉnh 15: xem Khang trên trang web, trước và sau, ba ký hiệu | `S005-khang-truoc-sau.png`, `S006-khang-truoc-sau.png`, Chrome headless | PASS |
| Lần chỉnh 13, S005: so khung với W03373B ở 1,2 đến 3,2 giây: quay đầu sang phải lúc 1,4 đến 1,5 giây, nghiêng về vai trái và cúi từ 1,6 giây, mắt nhắm và cười trong pha ôm, mắt híp lúc 2,6 giây, mở mắt và cười khi hạ tay | `S005-linh-mat-dang.png`, ảnh so sánh và video ghép ngoài repo (video gốc chưa rõ quyền sử dụng) | PASS |
| Lần chỉnh 13, S005: three.js `GLTFLoader` tạo kênh morph cho cả 4 phần lưới mặt; khi phát, `Fcl_EYE_Joy` 1,00 ở frame 30, `Fcl_MTH_Fun` 0,99 ở frame 39, đầu cúi tối đa khoảng 21° | `play_linh.mjs` ngoài repo | PASS |
| Lần chỉnh 13, S005: tay áo hai tay không lọt vào nhau ở frame 18 đến 72; tóc và mặt cách tay ít nhất 5,6 cm khi cúi | `linh_penetration.py`, `chin_gap.py` | PASS |
| Lần chỉnh 13, S005: cẳng tay phải ép ngực khi bắt chéo, trung bình frame 27 đến 60 từ 51 xuống 22 đỉnh, tối đa từ 68 xuống 25 đỉnh; bắp tay và các pha chuyển gần như không đổi, sâu nhất 5,4 cm ở frame 15 (trước 5,5 cm) | `linh_pen2.py` | PASS |
| Lần chỉnh 13, S005: lặp liền, không bước nhảy, không đổi tốc độ; đầu quay tối đa 2,5° giữa hai frame, cổ 1,7°, thân và vai dưới 1,2°; morph đổi tối đa 0,14 mỗi frame | `loop_check.py`, đo trên kênh GLB | PASS |
| Lần chỉnh 13: Khronos 0 lỗi, 8 cảnh báo; S001, S004, S006 trên Linh và cả tệp Khang trùng từng byte với trước; đồng bộ web | `gltf-validator`, so sánh kênh, `cmp`, `sync:technical-assets:check` | PASS |
| Lần chỉnh 12, S006: cổ tay gập tối đa phải 5,0°, trái 4,5° (đo lại trong Blender) | `linh_diag.py` | PASS |
| Lần chỉnh 12, S006: đầu ngón cách điểm đích 0 đến 0,9 cm ở frame 24 đến 34 (môi rồi cằm); khuỷu gập tối đa 132°; lặp liền; cẳng tay quay tối đa giữa hai frame 25,6° | log của công cụ, `loop_check.py`, `linh_smooth.py` | PASS |
| Lần chỉnh 12, S006: xem cổ tay bốn hướng ở frame 0, 14, 20, 26, 31, 38: cổ tay thẳng theo cẳng tay, không gãy, không thắt | render ngoài repo | PASS |
| Lần chỉnh 12, S006: bắp tay phải lọt vào thân 50 đến 59 đỉnh, sâu 3,7 đến 4,0 cm khi tay ở môi và cằm (lần 11: 49, sâu 3,1 đến 3,3 cm); khi hạ tay (frame 41 đến 43) bắp tay tối đa 80, cẳng tay tối đa 79 đỉnh, sâu 4,9 cm | đo ngoài repo | Chấp nhận, xem Known issues |
| Lần chỉnh 11, S006: khuỷu gập tối đa 139° → 133°; cổ tay tối đa 24,5°; lặp liền; cẳng tay quay tối đa giữa hai frame 33° → 25° | log của công cụ, `linh_diag.py`, `loop_check.py`, `linh_smooth.py` | PASS |
| Lần chỉnh 11, S006: so với W00042, môi ở frame 23 đến 26 (2,00 đến 2,10 giây), cằm ở frame 28 đến 34 (2,16 đến 2,36 giây) | ảnh so sánh ngoài repo | PASS |
| Lần chỉnh 11, S006: bắp tay lọt vào thân tối đa 62 đỉnh; cẳng tay tối đa 71 đỉnh, sâu tới 4,5 cm ở frame 41 đến 43 (hạ tay qua vạt áo trước hông) | đo ngoài repo | Chấp nhận, xem Known issues |
| Lần chỉnh 10, S006: đầu bốn ngón tụ lại, ngón cái chạm đầu ngón trỏ và ngón giữa ở các frame nâng tay, chạm miệng, xuống cằm; không còn mảnh ngón cái dẹt | `S006-ban-tay-chum.png` | PASS |
| Lần chỉnh 10, S006: cổ tay tối đa 24,5°, lặp liền, cẳng tay quay tối đa giữa hai frame 32° như lần 9 | `linh_diag.py`, `loop_check.py`, `linh_smooth.py` | PASS |
| Lần chỉnh 9, S006: cổ tay tối đa 24,5°; lặp liền, không bước nhảy; cẳng tay quay tối đa giữa hai frame 32° (lúc hạ tay, lần 8: 34,5°) | `linh_diag.py`, `loop-check.json` mục `linh_S006_after_rest`, `linh_smooth.py` | PASS |
| Lần chỉnh 9, S006: so khung với video W00042 ở 1,63 đến 2,36 giây, các pha nâng, chạm miệng, xuống cằm khớp tới 2,26 giây | ảnh so sánh ngoài repo (video gốc chưa rõ quyền sử dụng) | PASS |
| Lần chỉnh 9, S006: lọt vào thân, trung vị bắp tay 25 → 41 (tay áo tựa thân áo ở tư thế nghỉ, tay trái nghỉ cả clip), tối đa 71 → 55; cẳng tay tối đa 12 → 46 đỉnh, sâu 2,4 cm (frame 10 đến 13, cẳng tay đi sát vạt áo trước hông) | đo ngoài repo | Chấp nhận, xem Known issues |
| Lần chỉnh 8: độ xoắn giữa cẳng tay và bàn tay 70 đến 150° → 0° ở mọi frame đo của S004, S005, S006 | log của công cụ | PASS |
| Lần chỉnh 8: cổ tay tối đa 24,6° / 24,5° / 24,6°; ba clip lặp liền; tay áo S005 không lọt vào nhau ở frame 24 đến 66 | `linh_diag.py`, `loop_check.py`, `linh_penetration.py` | PASS |
| Lần chỉnh 8: xem bằng mắt bàn tay lúc nghỉ, nắm tay S005, ngón cái S004, bàn tay S006 | `ban-tay-linh.png` | PASS |
| Lần chỉnh 8: cẳng tay lọt vào thân tối đa S004 18 → 28, S005 38 → 69, S006 1 → 12 đỉnh, sâu khoảng 2 cm (tay áo tựa áo khoác khi hạ tay và khi bắt chéo) | đo ngoài repo | Chấp nhận, xem Known issues |
| Lần chỉnh 7, S005 frame 40: cẳng tay dốc 32° / 35° (lần 3: 18°); khuỷu thấp hơn vai 0,14 / 0,20 m; nắm tay ngoài cách thân 26 cm (lần 3: 30 cm) | log của công cụ | PASS |
| Lần chỉnh 7, S005: cổ tay tối đa 24,5°; lặp liền, không bước nhảy; tay áo trái lọt vào tay phải 0 đến 2 đỉnh; hai cẳng tay cách nhau tối thiểu 7,5 cm | đo ngoài repo, `loop-check.json` mục `linh_S005_after_rest` | PASS |
| Lần chỉnh 7, S005: lọt vào thân, trung vị bắp tay 9 → 37 (tay áo tựa thân áo ở tư thế nghỉ), tối đa 30 → 52; cẳng tay trung vị 7 → 16, tối đa 19 → 38 (tay trong ép ngực khi bắt chéo) | đo ngoài repo | Chấp nhận, xem Known issues |
| Lần chỉnh 6, S004: cổ tay tối đa 24,6°; lặp liền; khoảng cách hai bàn tay frame 20 đến 53 trùng lần 5; bắp tay lọt vào thân tối đa 53 đỉnh (lần 5: 65); cẳng tay quay tối đa giữa hai frame 25,8° | đo ngoài repo, `loop-check.json` | PASS |
| Lần chỉnh 3, xem bằng mắt S006 từng nhóm 2 đến 4 frame, cả hai tay | `S006-linh.png`, render ngoài repo | PASS |
| Vòng lặp: Master S004 đến S006 lặp liền; Linh trước khi sửa lệch ở mối nối, sau khi sửa lặp liền, không còn bước nhảy tư thế | `artifacts/TASK-0031/loop-check.json` | PASS |
| Vòng lặp S004 trên Linh sau lần chỉnh 3: cẳng tay trái đổi tốc độ ở mối nối 1° → 4,9° mỗi frame; hết ở lần chỉnh 4 | `loop-check.json` | PASS |
| Sau khi khép vòng: cổ tay tối đa 24,7°; 8 frame cuối xuyên thân không tăng (S004 bắp tay 36 → 24, cẳng tay 5 → 0) | đo ngoài repo | PASS |
| Khang ra tệp trùng từng byte với trước khi đổi script | `cmp` | PASS |
| Xem bằng mắt ba video trên Linh | `artifacts/TASK-0031/videos/` | PASS |
| Khang với bản ký hiệu mới | | NOT YET TESTED |
| Trang web xem trước trong trình duyệt | không chạy server web | SKIPPED |
| Duyệt kỹ thuật 3D Lead, kiểm chứng ngôn ngữ | | NOT YET TESTED |

## Evidence and generated artifacts

| Tệp | SHA-256 |
|---|---|
| `assets/exports/signs/staging/khang-drafts.glb`, lần chỉnh 15 | `687EABB2C46324416880B88790EBA0ACD1A914977F0133EB6E67CE311E676396` |
| `assets/exports/signs/staging/khang-drafts.glb`, bản của Nhật (`b51ce63`) | `81ADE1C905F734F9F9B1DFBEDE92E7490858238F2B0842B757DD4EF1398DAECB` |
| `assets/exports/signs/staging/linh-drafts.glb`, lần chỉnh 14 | `DF39C42531C8972F585C42764EF6456C8A172845F6D6648EB4D0144B602CE284` |
| `assets/exports/signs/staging/linh-drafts.glb`, lần chỉnh 13 | `C149CDD7BF2CBCDABD38F236A0B03060172E377538725328FF6CBF1E539088D7` |
| `assets/exports/signs/staging/linh-drafts.glb`, lần chỉnh 12 | `C5C1CF3AA4A5D593DDC66A8EE270CE3BAC33885F4825FDD545B5682799948A21` |
| `assets/exports/signs/staging/linh-drafts.glb`, lần chỉnh 2 | `992380A64187A376DDF3A9386AB629B44FA84309AFE1CF012F03A6079499B30E` |
| `assets/exports/signs/S005.glb`, 0.3.1-draft | `65F84F2B40EDF3C54961DCD81469817ED61572FF130B95FC882487FE52F9CFE7` |
| `blender/working/signs/S005/S005.blend`, 0.3.1-draft | `80C30A154C0E51E796E7DFCB7A710044CE3053F4F3D863B1CCA4DC1E4215C6A4` |

So sánh với `linh-drafts.glb` trước đó của Nhật (`b51ce63`), cùng cách đo:

| Số đo | Trước | Sau |
|---|---|---|
| S005 nắm tay trái cách mặt ngực | 10,0 đến 14,7 cm | 6,5 cm |
| S005 nắm tay trái cao nhất | 1,27 m | 1,24 m |
| S005 nắm tay phải cách mặt ngực | 2,9 đến 5,8 cm | 2,5 cm |
| S006 đầu ngón so với đường miệng, đoạn chạm | cao hơn 3,0 đến 3,8 cm | cao hơn 0,7 đến 1,1 cm |

## Known issues and limitations

1. Lần chỉnh 2 đưa cánh tay trái S005 ra trước tối đa 13,9 cm để hai tay áo dày không xuyên nhau; nhìn nghiêng thấy tay trái nổi khỏi ngực rõ hơn người ký thật, vì tay áo của Linh dày.
2. Linh có tỷ lệ anime, khoảng vai tới cằm chỉ khoảng 7 cm, nên nắm tay S005 ở ngực trên vẫn gần cằm hơn người ký thật.
3. Bảng ngực và mốc miệng của Linh là số đo cố định trên lưới lúc nghỉ; đổi nhân vật hoặc trang phục thì cần đo lại.
4. Đầu clip của S004 trên Linh bắt đầu bằng tư thế nghỉ chữ A của Master chuyển sang, hai tay hơi dang; có từ script của Nhật.
5. Từ lần chỉnh 15, Khang dùng các bản ký hiệu mới; S004 trên Khang vẫn là chuyển thẳng, cổ tay gập tới 51,3° vì phiếu không có nhận xét và chưa chỉnh.
6. Biểu cảm khuôn mặt: từ lần chỉnh 13 chỉ S005 trên Linh có; S004, S006 và Khang chưa có, xem TASK-0011 mục 13.
7. Lần chỉnh 3: để tránh áo rộng, tay buông của Linh dang ra khoảng 25 đến 30° như tư thế chữ A; ở đầu và cuối S005 khuỷu hơi cong ra ngoài, nhìn giống chống tay lên hông. Dáng này có từ tư thế nghỉ của Master. S004 đã sửa ở lần chỉnh 4.
8. S004 sau lần chỉnh 4: khi tay chuyển từ buông lên ngực (frame 12 đến 17) và hạ xuống (frame 58 đến 65), bắp tay còn lấn vào cạnh áo 3 đến 6 cm, tối đa 63 đỉnh; ở tư thế nghỉ, tay áo tựa vào thân áo với 37 đến 47 đỉnh sâu 2 đến 3 cm. Bàn tay trái là nền cho nắm tay phải nên không đẩy xa được mà không lệch chỗ chạm.
9. Lần chỉnh 3: lúc hạ tay S006 (frame 35 đến 38) cẳng tay phải quay tới 35° giữa hai frame, do bàn tay nguồn rơi rất nhanh; S004 có chỗ 34°. Ở chạm miệng S006, khuỷu nâng gần ngang vai vì Linh có cổ ngắn.
10. Bảng thân, độ dày tay áo và các ngưỡng đẩy là số đo riêng của Linh với áo cardigan hiện tại.
11. Tư thế nghỉ, cách xoay bắp tay theo mặt phẳng khuỷu và dáng ngón cái mới chỉ áp dụng cho S004; S005, S006 vẫn như lần chỉnh 3.
13. Gốc ngón cái của Linh có phần màng dày do cách gắn xương của lưới VRoid; rút ngắn ngón cái ở lần chỉnh 6 làm bớt nhưng không mất hẳn.
14. Do khuỷu phải gập sớm, ở frame 14 đến 17 nắm tay phải chờ phía trên lòng bàn tay trái thay vì với xuống chạm sớm; hai tay gặp nhau từ frame 20 như trước.
15. Rút ngắn ngón cái dùng kênh dịch chuyển xương, có ở cả ba ký hiệu từ lần chỉnh 9.
16. S005 sau lần chỉnh 7: khi bắt chéo, cẳng tay phải (tay trong) ép vào ngực áo tối đa 38 đỉnh, sâu 2 cm; nới xa ngực hơn thì tay trái phải chìa ra trước nhiều hơn để hai tay áo không xuyên nhau. Pha chuyển ở frame 22 và 70 hai bàn tay đi qua trước bụng với khuỷu dang ra.
17. Nắm tay S005 ở ngực trên gần xương quai xanh như bản Master; vì cổ Linh ngắn nên nhìn gần cằm hơn người thật.
18. Sau lần chỉnh 8, cẳng tay lọt vào thân nhiều hơn (S005 tối đa 69 đỉnh khi bắt chéo, S004 28 đỉnh khi hạ tay), sâu khoảng 2 cm.
19. S005 dùng nắm tay và S006 dùng dáng chụm dựng trên Linh thay cho dáng ngón của bản nguồn (`--thumb-pinch`, `bunched_tight`); S004 vẫn chép dáng ngón từ Master cho bàn tay trái ngửa và nắm tay giơ ngón cái.
20. Video và ảnh của S004 và S006 thay đổi ở cổ tay và ngón do lần chỉnh 8.
21. S006 sau lần chỉnh 11: khi chạm miệng khuỷu vẫn gập 131 đến 133° và khuỷu chỉ thấp hơn vai khoảng 17 cm vì cổ Linh ngắn; ở mức này mặt trước khuỷu áo còn một nếp nhỏ, không còn mỏm nhọn rõ. Sau pha cằm clip hạ tay về nghỉ, trong khi video gốc đưa tay lại lên miệng cho phần "uống".
22. S006 sau lần chỉnh 12: cẳng tay phải lấn vạt áo trước hông khi nâng tay (frame 11 đến 12, tối đa 45 đỉnh, sâu 2,4 cm) và khi hạ tay (frame 41 đến 43, tối đa 79 đỉnh, sâu 4,9 cm); bắp tay phải tựa cạnh ngực sâu khoảng 4 cm khi tay ở môi và cằm.
23. Giới hạn cổ tay 5° chỉ áp dụng cho S006; S004 và S005 vẫn giới hạn 25°.
24. S005 sau lần chỉnh 13: góc cúi chỉ còn 75% video, khoảng 22° thay cho 29°, để tóc mái không che mặt. Mắt dùng `Fcl_EYE_Joy` của VRoid nên là mắt nhắm cong kiểu anime, không có nếp nheo và lông mày chau như người ký. Người ký còn lắc thân sang trái khoảng 3 cm; Linh chỉ nghiêng thân 2 đến 2,5° quanh xương sống nên dịch khoảng 1,5 cm. Độ nhô vai trong số đo MediaPipe tăng cả lúc nâng và hạ tay, phần lớn do điểm vai bị cánh tay kéo theo, nên chỉ lấy một nửa. Số đo lấy từ video "thương yêu" như bản Master, chưa được người thành thạo xác nhận.
25. Sau lần chỉnh 14, da thân của Linh trong `linh-drafts.glb` là vật liệu PBR có ánh sáng, còn mặt vẫn không nhận ánh sáng; nhìn rất gần thấy cổ hơi khác tông với mặt. Cách chuẩn hơn là trang xem trước nạp Linh dạng VRM với MToon như trang Anime, nhưng các thông số MToon trong tệp của Nhật đặt màu bóng trắng nên cũng không có sáng tối; cần Nhật xem lại cả hai. Trang Anime dùng `s001-vroid.glb` nên không bị ảnh hưởng.
26. S006 trên Linh và Khang nay chậm gấp 2 lần video gốc; tệp Master `S006.glb` giữ tốc độ thật.
27. Khang sau lần chỉnh 15: mặt dựng bằng xương nên mắt nhắm hẳn vẫn còn một vệt lòng trắng nhỏ ở khóe; nụ cười chỉ là khóe miệng nâng, không có nếp má. Ở S005 tay trái chìa ra trước tối đa 5,3 cm để hai cẳng tay không chạm nhau, nên nắm tay trái hơi nổi khỏi ngực. Bảng ngực `KHANG_CHEST` đo trên lưới lúc nghỉ; đổi trang phục thì cần đo lại. Các số mặt và đầu cùng lấy từ video "thương yêu", chưa được người thành thạo xác nhận.
28. Miệng S006 trên Khang giữ khép như Linh, khác đề xuất "miệng chưa há ra" trong phiếu; lý do như lần chỉnh 14.
12. `linh-drafts.glb` nặng 27 MB, phần lớn là texture của nhân vật. Hướng dẫn xuất web của bộ skill đặt ngân sách 2 đến 5 MB cho một model chính và đề xuất nén meshopt, texture WebP hoặc KTX2. Việc này thuộc tệp nhân vật của Nhật nên chưa làm.

## Git branch and commit information

- Branch: `feat/task-0031-mien-linh-signs`, base `origin/nhatdoankhanh/task-0023-home-linh` (`b51ce63`), merge commit gộp TASK-0011.
- Commit task này được tạo sau khi viết báo cáo, nên không tự ghi được hash; xem `git log`. Lần chỉnh 1 đến 14 đã push (tới `58d478a`, ngày 2026-12-07); lần chỉnh 15 chưa push.

Gộp `main` ngày 2026-12-08 trước khi merge PR #5: `main` đã có nhánh của Nhật và commit `d1c8f63` thêm S002, S003 vào `retarget-sign-drafts.mjs` (bản trước các lần chỉnh của task này) cùng `linh-drafts.glb`, `khang-drafts.glb` dựng lại. Script gộp giữ danh sách ký hiệu của Nhật và mọi chỉnh sửa của task này; `bodyProxy` chỉ bật cho ký hiệu có kiểu riêng để S002, S003 trên Linh giữ cách chuyển thẳng. Hai GLB dựng lại: S002, S003 trùng từng kênh với bản của Nhật trên `main`, S001, S004, S005, S006 trùng từng kênh với `5d616cf`; Khronos 0 lỗi (Linh 8, Khang 11 cảnh báo); đồng bộ web; `validate:data`; 8 kiểm thử Node; 10 kiểm thử web; typecheck PASS.

## Outstanding blockers

- Nhánh của Nhật chưa merge vào `main`; cần thống nhất thứ tự merge giữa nhánh Nhật, TASK-0011 và nhánh này.

## Owner manual acceptance checklist

- [ ] Xem `artifacts/TASK-0031/S00x-linh.png` và ba video `artifacts/TASK-0031/videos/S00x-linh.mp4`, xác nhận ngón cái S004, hai cánh tay S005 và cổ tay S006 trên Linh.
- [ ] Lần chỉnh 3: xác nhận cổ tay không quá 25°, bắp tay không xuyên thân, pha nâng và hạ tay của S006.
- [ ] Lần chỉnh 4: xác nhận tư thế nghỉ mới ở đầu và cuối S004.
- [ ] Lần chỉnh 5: xác nhận vai và ngón cái phải của S004 (`S004-linh-vai-ngon-cai.png`, video).
- [ ] Lần chỉnh 6: xác nhận độ dài ngón cái, ngón cái không ưỡn ra sau, khuỷu phải gập từ khi đưa tay lên.
- [ ] Lần chỉnh 7: xác nhận dáng bắt chéo tay, tư thế nghỉ đầu và cuối của S005.
- [ ] Lần chỉnh 8: xác nhận ngón tay và cổ tay ở cả ba ký hiệu (`ban-tay-linh.png`, video).
- [ ] Lần chỉnh 9: xem S006 cạnh video gốc W00042, xác nhận pha nâng tay, chạm miệng và khuỷu thấp.
- [ ] Lần chỉnh 10: xác nhận dáng chụm của bàn tay phải S006 (`S006-ban-tay-chum.png`, video).
- [ ] Lần chỉnh 11: xác nhận khuỷu, vai và pha cằm của S006 (`S006-khuyu-tay.png`, video).
- [ ] Lần chỉnh 12: xác nhận cổ tay S006 thẳng (≤ 5°) mà dáng chạm môi và cằm vẫn tự nhiên.
- [ ] Lần chỉnh 13: xem `videos/S005-linh-mat.mp4` và `S005-linh-mat-dang.png`, xác nhận đầu nghiêng và cúi, mắt nhắm, nụ cười của S005; quyết định giữ góc cúi 75% hay để đủ như video.
- [ ] Lần chỉnh 14: mở trang xem trước, xác nhận da và ngón tay Linh dễ nhìn, S006 đủ chậm ở 1× và 0,5×, tên "Thương yêu"; gửi Thảo xem lại.
- [ ] Mở trang xem trước của Nhật, chọn Linh, phát S004, S005, S006 ở 1× và 0,5×.
- [ ] Lần chỉnh 15: mở trang xem trước, chọn Khang, xem nắm tay và đầu, mặt S005, bàn tay chụm S006 ở 1× và 0,5× (`khang-can-truoc-sau.png`); gửi Thảo xem lại.

## Next recommended tasks

- Nếu cần, chỉnh cổ tay S004 trên Khang như S005 và S006.
- Nhờ Nhật xem lại thay đổi trong `retarget-sign-drafts.mjs`.
- Bàn với Nhật về nén `linh-drafts.glb` cho web (meshopt, texture WebP hoặc KTX2) theo `blender-export-pipelines`.

Không tự động bắt đầu task kế tiếp.
