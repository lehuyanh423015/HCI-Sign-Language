# TASK-0013F — S003 “Xin lỗi”: đánh bóng nhịp cọ lòng bàn tay

- Ngày/múi giờ: 2026-12-01, Asia/Saigon.
- Worktree: `E:\University\Semester_7\HCI\BTL-worktrees\active-3d`.
- Nhánh/HEAD local: `feat/s003-xin-loi` / `a7584a38854e2875e86cf0aa494ad5cb531ea4ed`; remote `origin` là repository HCI-Sign-Language của nhóm.
- Phạm vi: chỉ S003, bản dựng và chứng cứ TASK-0013F. Trạng thái: **WAITING_FOR_OWNER_REVIEW**; các kiểm tra kỹ thuật trong ma trận đạt. Duyệt ngôn ngữ **NOT YET TESTED**.

## Tóm tắt và baseline được chấp nhận

Chủ dự án đã xem hai video TASK-0013E và chấp nhận hình dáng, vị trí và tương tác tay về mặt thị giác. Vì vậy bản này giữ tư thế tay trên úp/tay dưới ngửa, ngón duỗi nhẹ, ngón cái, độ chồng lòng bàn tay, quỹ đạo nhỏ, mặt/NMM trung tính và Action `S003_MAIN`. Chỉ đổi nhịp từ **hai vòng × 16 frame** thành **ba vòng × 12 frame**. Chọn ba vòng vì đạt yêu cầu lặp rõ hơn mà vẫn giữ tốc độ vừa phải và không phải tăng số vòng hoặc biên độ quá mức.

Worktree đã bẩn trước task, gồm thay đổi S003/TASK-0013B–E và các file S002/báo cáo khác; tất cả được bảo toàn. Đã sao lưu 14 file nguồn, script, GLB, video TASK-0013E, Master và tham chiếu ngoài repository tại `C:\Users\admin\AppData\Local\Temp\TASK-0013F-S003-before\` trước khi sửa. SHA-256 Master `DCA77E3D11463C25B783310D057CFD64C38D04A6D89A0F181B27F9CA143C5FEC`; video tham chiếu `D68F5D054EB69FA1E826B0FA95F561250BE3BFC6FD2A9EC39220A25A1FF988B9`. Cả hai và hai MP4 TASK-0013E giữ đúng hash sau task. Blender 5.2.4 LTS, MPFB 2.0.18, Master v1.0.0, rig 137 bone.

## Thời gian, spec và độ liên tục

| Chỉ số | TASK-0013E | TASK-0013F |
|---|---:|---:|
| Tổng thời lượng | 72 frame, 2,4 s | 72 frame, 2,4 s |
| Pha cọ | frame 24–56, 32 frame | frame 20–56, 36 frame |
| Vòng cọ | 24–40; 40–56 | 20–32; 32–44; 44–56 |
| Thời gian mỗi vòng | 16 frame, 0,533 s | 12 frame, 0,400 s |
| Thời gian chuẩn bị tới vòng đầu | 24 frame | 20 frame |
| Về tư thế thấp/nghỉ | frame 62/72 | frame 62/72, giữ nhịp trả tay |

`polish_rubbing_cycles.py` lấy tám pha góc arm/wrist của vòng TASK-0013E đã được chấp nhận, khớp một điều hòa tuần hoàn cho từng kênh và lấy mẫu mỗi frame của ba vòng. Cách này giữ quỹ đạo khép kín, tránh lặp easing độc lập ở cuối từng vòng và cho spec 42 key pose xác định. Script từ chối spec lạ; chạy lại trên chính spec cuối trả đúng byte, không thêm vòng. Pose lift chuyển 12→10, hover 19→16; tư thế release 62 và nghỉ 72 giữ nguyên. Không đổi hand pose, finger override, hierarchy hoặc NMM.

**Đo từ Action đã dựng:** ba vòng khép với sai số 0; tay trên `.R` quay CW, tay dưới `.L` CCW theo quy ước nhìn mặt phẳng XY từ +Z. Biên độ X/Y mỗi vòng khoảng 33,92/13,64 mm (trên) và 18,10/10,12 mm (dưới); biên độ X tương đối hai tay 52,02 mm, gần TASK-0013E 52,06 mm. Bước tâm lớn nhất 8,74/4,63 mm/frame; trôi khuỷu tối đa 24,84/14,76 mm; bước hướng cổ tay tối đa 0,129°/0,100°; điểm vai đo được đứng yên trong pha cọ. Tại ranh frame 32 và 44, mẫu ±0,1 frame cho góc tiếp tuyến 7,03° (trên), 5,19° (dưới), tỉ lệ tốc độ sau/trước 1,064 và 1,035. Góc giữa hai **bước nguyên frame** lần lượt 66,29° và 50,40° do quỹ đạo ellipse hẹp ở cực trị; các cực trị giữa vòng cũng tương tự. Đó không phải bằng chứng một điểm dừng ở ranh vòng. Chuyển động hình ảnh đã được xem ở góc trước, góc nâng và cận cảnh; đánh giá độ tự nhiên cuối cùng vẫn thuộc chủ dự án.

## Căn tay và hình học

Đo trên 37 frame nguyên của pha cọ: dải X của hai vùng bề mặt lòng bàn tay đối diện chồng 28,18–80,15 mm; khoảng cách cặp vertex bề mặt gần nhất 11,02–26,62 mm. Đây là proxy hình chiếu và khoảng cách vertex, **không chứng minh tiếp xúc vật lý**. Kiểm tra BVH 1713 tam giác tay mỗi phía tại frame 20–56 với bước 0,5 frame: **0 cặp giao** ở 73 mẫu. Khoảng cách vertex gần nhất của toàn mesh tay ở cùng mẫu: 2,746 mm. Những phép đo này không bao phủ liên tục mọi thời điểm và loại một số tam giác biên cổ tay; đối chiếu ảnh/video không thấy clipping mới ở các khung đã xem. Bản cận cảnh vẫn có khe hở nhỏ ở một số pha, như baseline được chủ dự án chấp nhận.

## File và bằng chứng

Sửa: `blender/animation-specs/S003_MAIN.json` (SHA-256 `B985AC681C667F33B1A21BA80F0A32BA4870CFAA16A8F2DA1ACCEDF5D5561CC3`), `blender/working/signs/S003/S003.blend` (`3AD1DC3753C962DD9C0D595349946E4EBBC0DD833E80F365362D5C407FC50876`), `blender/working/signs/S003/sign.json` (`0.5.0-draft`; trạng thái duyệt kỹ thuật/ngôn ngữ giữ `NOT YET TESTED`), staging và canonical S003 GLB (cùng SHA-256 `B9CB52E85303E17A2826E7746781A0D64C9A20F5174CBB7D7E810AF7182A16B0`). Cập nhật ba script đo riêng S003 để nhận khoảng frame/bước mẫu theo tham số; thêm `polish_rubbing_cycles.py`, `analyze_final_rubbing.py`, `render_final_rubbing_closeup.py`. Không sửa shared tooling, Master, web, catalog hoặc dấu khác.

- Toàn cảnh: `docs/reports/artifacts/TASK-0013F/s003-xin-loi-final-motion-polish-720p.mp4` — 1280×720, 30 FPS, 72 frame, 2,4 s; SHA-256 `1E876956898369DA28B80E67CDB38DC00F6A64F397396B561392A32D079EEC54`.
- Cận cảnh: `docs/reports/artifacts/TASK-0013F/s003-hand-rubbing-final-closeup-720p.mp4` — 1280×720, 30 FPS, 37 frame, 1,233 s; SHA-256 `CF694C34B4A76E091A575A7C2F6D02583C51E444AD5648257749B5C550F3206E`.
- Chẩn đoán chính: `docs/reports/artifacts/TASK-0013F/rubbing-cycle-analysis.json`; cùng thư mục có authoring, build, spec, surface, collision, clearance, Blender, GLB/Khronos và package JSON. Các PNG frame trung gian đã xóa sau khi xem. Bằng chứng TASK-0013B/C/D/E giữ nguyên.

## Lệnh chính đã thực sự chạy

`blender.exe` là `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`; các lệnh chạy trong `active-3d`:

```text
python blender/working/signs/S003/polish_rubbing_cycles.py --input-spec <TASK-0013E-backup-spec> --output-spec blender/animation-specs/S003_MAIN.json --report docs/reports/artifacts/TASK-0013F/cycle-authoring.json
node tools/validate-sign-motion-spec.mjs --spec blender/animation-specs/S003_MAIN.json --report docs/reports/artifacts/TASK-0013F/motion-spec-validation.json
blender.exe --background <TASK-0013E-S003.blend> --python blender/scripts/build_sign_animation.py -- --spec blender/animation-specs/S003_MAIN.json --pose-library blender/poses/technical-hand-poses.json --output-blend <temporary-final.blend> --report docs/reports/artifacts/TASK-0013F/animation-build.json --overwrite-action
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/check_hand_triangle_overlap.py -- docs/reports/artifacts/TASK-0013F/hand-triangle-overlap.json --start 20 --end 56 --step 0.5
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/measure_hand_mesh_clearance.py -- docs/reports/artifacts/TASK-0013F/hand-mesh-clearance.json --start 20 --end 56 --step 0.5
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/measure_palm_surfaces.py -- docs/reports/artifacts/TASK-0013F/palm-surfaces.json --start 20 --end 56
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/analyze_final_rubbing.py -- --output docs/reports/artifacts/TASK-0013F/rubbing-cycle-analysis.json --surface docs/reports/artifacts/TASK-0013F/palm-surfaces.json --clearance docs/reports/artifacts/TASK-0013F/hand-mesh-clearance.json --overlap docs/reports/artifacts/TASK-0013F/hand-triangle-overlap.json
blender.exe --background blender/working/signs/S003/S003.blend --python blender/scripts/validate_sign_animation.py -- --sign-id S003 --expected-clip S003_MAIN --output docs/reports/artifacts/TASK-0013F/blender-validation.json
blender.exe --background blender/working/signs/S003/S003.blend --python blender/scripts/export_sign_animation.py -- --clip S003_MAIN --output assets/exports/signs/staging/S003-technical-draft.glb --report docs/reports/artifacts/TASK-0013F/glb-export.json
node tools/validate-sign-draft.mjs --sign-id S003 --clip S003_MAIN --asset assets/exports/signs/S003.glb --report docs/reports/artifacts/TASK-0013F/glb-validation.json
node tools/validate-sign-package.mjs --report docs/reports/artifacts/TASK-0013F/sign-package-validation.json
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/render_counter_rotation_review.py -- --output-directory docs/reports/artifacts/TASK-0013F --views front_half rub_elevated --resolution 640 720 --video s003-xin-loi-final-motion-polish-720p.mp4
blender.exe --background blender/working/signs/S003/S003.blend --python blender/working/signs/S003/render_final_rubbing_closeup.py -- --output-directory docs/reports/artifacts/TASK-0013F --views rub_closeup --resolution 1280 720 --video s003-hand-rubbing-final-closeup-720p.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames,duration -of json <each-MP4>
git status --short --branch; git rev-parse HEAD (GIT_OPTIONAL_LOCKS=0; chỉ đọc)
```

## Ma trận kiểm tra

| Kiểm tra | Kết quả | Evidence |
|---|---|---|
| Spec 42 pose, 72 frame; authoring chạy lại không đổi byte | PASS | `motion-spec-validation.json`, kiểm tra hash candidate |
| Action, rig 137 bone, bind, FPS, NMM trung tính | PASS | `animation-build.json`, `blender-validation.json` |
| Ba vòng khép, CW/CCW, tiếp tuyến ranh vòng, khuỷu/cổ tay | PASS | `rubbing-cycle-analysis.json` |
| Giao mesh ở 73 mẫu 0,5 frame | PASS: 0 giao | `hand-triangle-overlap.json` |
| Khoảng cách vertex tay | PASS: tối thiểu 2,746 mm | `hand-mesh-clearance.json` |
| Vùng lòng bàn tay đối diện | MEASURED; owner visual acceptance còn chờ | `palm-surfaces.json`, hai MP4 |
| Blender export, GLB 137 joint/clip, Khronos | PASS | `glb-export.json`, `glb-validation.json` |
| Sign package và thông số hai video | PASS | `sign-package-validation.json`, `ffprobe` |
| Ngôn ngữ/NMM theo chuyên gia | NOT YET TESTED | Chưa có đánh giá ngôn ngữ |

Exporter nhắc lại giới hạn bốn joint influence mỗi vertex và chuẩn hóa; Khronos không báo lỗi. Kiểm tra trình duyệt WebGL cho bản TASK-0013F: **NOT YET TESTED** vì task chỉ yêu cầu xuất/kiểm GLB và không sửa frontend.

## Git, giới hạn và checklist chủ dự án

Không có blocker kỹ thuật còn mở. Khoảng tiếp xúc thực và độ giống quỹ đạo 3D không thể xác nhận từ video tham chiếu trước mặt; bản ba vòng là điều chỉnh theo yêu cầu chủ dự án, chưa là xác minh ngôn ngữ. Worktree vẫn dirty; các file S002 và báo cáo TASK khác có trước task được giữ. Không chạy Git add, commit, push, pull, merge, rebase, reset, restore, clean, stash, checkout, switch hay worktree; không PR/release. Không tạo bản sao `_local-review` trong repo chính vì task yêu cầu làm việc độc quyền trong `active-3d`.

- [ ] Xem toàn cảnh 1×: ba vòng có đọc được và đoạn chuẩn bị/hạ tay có tự nhiên không?
- [ ] Xem cận cảnh 1×: frame 20/32/44/56 và chuyển tiếp giữa các vòng có mượt, hai tay không xuyên hay lệch dáng không?
- [ ] Xác nhận bản final polish hoặc nêu điểm cần chỉnh; đánh giá ngôn ngữ riêng. Chưa xuất bản hoặc tích hợp Git.

Không tự động bắt đầu task khác. **WAITING_FOR_OWNER_REVIEW**.
