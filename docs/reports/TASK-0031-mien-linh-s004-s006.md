# TASK-0031 — Đưa S004–S006 bản mới sang nhân vật Linh

- Ngày/Timezone: 2026-12-01, Asia/Ho_Chi_Minh; lần chỉnh 2 ngày 2026-12-02
- Branch/base commit: `feat/task-0031-mien-linh-signs` từ `origin/nhatdoankhanh/task-0023-home-linh` tại `b51ce63`, gộp thêm `feat/task-0011-mien-signs-s004-s006` tại `067252e`
- Scope: dùng nhân vật Linh (VRoid AvatarSample_A) của Nhật cho ba ký hiệu của Lê Quang Miền: S004 "giúp đỡ" 0.4.1, S005 "yêu" 0.3.1, S006 "ăn" 0.3.0; bản gốc vẫn dựng trên Master Avatar v1.0.0 rồi chuyển sang Linh bằng `tools/retarget-sign-drafts.mjs`
- Overall status: PARTIAL. Kỹ thuật PASS; duyệt kỹ thuật của 3D Lead, kiểm chứng ngôn ngữ và kiểm tra trong trình duyệt chưa thực hiện

## Executive summary

Theo yêu cầu chủ task, ba ký hiệu được chỉnh trên nhân vật Linh của Nhật thay cho Master. Bản gốc vẫn dựng bằng quy trình Blender của nhóm để giữ bộ kiểm tra; `linh-drafts.glb` được tạo lại từ S004 0.4.1, S005 0.3.1 và S006 0.3.0 rồi chỉnh riêng cho Linh. Khang chưa được làm lại trong task này.

Chạy nguyên script của Nhật với các bản mới cho thấy hai lỗi trên Linh. S005: script kéo hai cổ tay lùi 7,5 cm, hợp với bản 0.2 vốn chìa xa ngực, nhưng bản 0.3 đã áp ngực nên nắm tay phải lún vào người Linh, nắm tay trái lên sát cằm vì Linh có cổ ngắn. S006: mốc miệng ước lượng từ xương mắt nằm cao hơn đỉnh mũi và lọt vào trong mặt, nên bàn tay che cả mũi. Ngoài ra ngón cái hai tay S005 dựng lên khỏi nắm tay, lỗi có từ bản Master.

Lần chỉnh 2 (2026-12-02), theo nhận xét của chủ task sau khi xem bản đầu trên Linh: ngón cái phải S004 chưa tự nhiên, hai cánh tay S005 xuyên qua nhau, cổ tay phải S006 gập quá mạnh. Đo trên Linh: khớp gốc ngón cái gập 54°; trục hai cẳng tay S005 chỉ cách nhau 1 đến 4 cm trong khi tay áo cardigan dày tới 5,5 cm, 44 đến 68 đỉnh lưới tay áo trái lọt vào tay phải; cổ tay S006 gập 75°. Sau khi sửa: ngón cái giơ lên gần thẳng, khớp gốc 37°; cả cánh tay trái S005 đưa ra trước đè lên tay phải, còn 0 đến 2 đỉnh chạm nhau ở chỗ nắm tay tựa cổ tay áo; cổ tay S006 gập tối đa 45°, đầu ngón vẫn ở môi; mọi cổ tay trên Linh gập tối đa khoảng 50°. Có video góc thẳng, góc nghiêng và cận cho cả ba ký hiệu.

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

## Created and modified files

- Sửa: `tools/retarget-sign-drafts.mjs`, `assets/exports/signs/staging/linh-drafts.glb`
- Sửa S005: `blender/working/signs/S005/S005.blend`, `sign.json`, `evidence/{retarget,blender-validation,glb-export}.json`, `previews/*`, `assets/exports/signs/S005.glb`, `docs/reports/artifacts/TASK-0011/S005-{glb-validation,threejs-node-playback}.json`
- Mới: báo cáo này, `docs/reports/artifacts/TASK-0031/{S004-linh,S005-linh,S006-linh}.png`, `linh-measurements.json`, `linh-review-2.json`, `videos/S00x-linh.mp4`
- Không đổi: `assets/exports/signs/staging/khang-drafts.glb`, các tệp S001, giao diện web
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
| Khang ra tệp trùng từng byte với trước khi đổi script | `cmp` | PASS |
| Xem bằng mắt ba video trên Linh | `artifacts/TASK-0031/videos/` | PASS |
| Khang với bản ký hiệu mới | | NOT YET TESTED |
| Trang web xem trước trong trình duyệt | không chạy server web | SKIPPED |
| Duyệt kỹ thuật 3D Lead, kiểm chứng ngôn ngữ | | NOT YET TESTED |

## Evidence and generated artifacts

| Tệp | SHA-256 |
|---|---|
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
5. Khang vẫn dùng bản ký hiệu cũ trong `khang-drafts.glb`; chưa chạy lại vì chưa kiểm tra.
6. Biểu cảm khuôn mặt chưa có, xem TASK-0011 mục 13.

## Git branch and commit information

- Branch: `feat/task-0031-mien-linh-signs`, base `origin/nhatdoankhanh/task-0023-home-linh` (`b51ce63`), merge commit gộp TASK-0011.
- Commit task này được tạo sau khi viết báo cáo, nên không tự ghi được hash; xem `git log`. Chưa push.

## Outstanding blockers

- Nhánh của Nhật chưa merge vào `main`; cần thống nhất thứ tự merge giữa nhánh Nhật, TASK-0011 và nhánh này.

## Owner manual acceptance checklist

- [ ] Xem `artifacts/TASK-0031/S00x-linh.png` và ba video `artifacts/TASK-0031/videos/S00x-linh.mp4`, xác nhận ngón cái S004, hai cánh tay S005 và cổ tay S006 trên Linh.
- [ ] Mở trang xem trước của Nhật, chọn Linh, phát S004, S005, S006 ở 1× và 0,5×.
- [ ] Quyết định có làm lại Khang không.

## Next recommended tasks

- Chạy lại Khang với các bản ký hiệu mới và chỉnh tương tự nếu cần.
- Nhờ Nhật xem lại thay đổi trong `retarget-sign-drafts.mjs`.

Không tự động bắt đầu task kế tiếp.
