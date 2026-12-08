# TASK-0014B — Xác nhận gói bàn giao kỹ thuật S002/S003 trước commit

- Ngày/múi giờ: 2026-12-01, Asia/Saigon.
- Worktree duy nhất được kiểm tra: `E:\University\Semester_7\HCI\BTL-worktrees\s002-s003-handoff`.
- Branch/HEAD: `feat/s002-s003-handoff` / `a7584a38854e2875e86cf0aa494ad5cb531ea4ed` (cùng ref `origin/main` cục bộ lúc tạo worktree; không fetch để xác minh remote hiện tại).
- Phạm vi: validation-only; không chỉnh mã, animation, metadata, export hoặc Git. Chỉ tạo báo cáo này và diagnostic JSON trong `docs/reports/artifacts/TASK-0014B/`.
- Kết luận: **PASS về tính đầy đủ và tương thích kỹ thuật**; **có điều kiện trước commit** vì cần chủ dự án quyết định hai vấn đề metadata ở mục 14. Duyệt hình/ngôn ngữ **NOT TESTED**. **WAITING_FOR_OWNER_REVIEW**.

## 1. Tóm tắt

Đủ đúng **22/22 file được chỉ định**, gồm 6 tracked modified và 16 untracked trước audit; không có file staged hay file khác lẫn vào. Mười file lõi S002 khớp byte với commit `6f19f07`. Các hash quan trọng S002/S003 và ba MP4 khớp TASK-0014A/TASK-0013F. Validator spec, Blender, GLB/Khronos và sign package đều PASS. Bộ dựng chung dựng lại S001, S002, S003 thành công trên bản sao tạm; Action S002/S003 dựng lại có cấu trúc và mẫu tư thế khớp nguồn giao. Hai bản S003 GLB có SHA-256 giống nhau.

## 2. Git baseline và phạm vi làm việc

Lệnh `git status --porcelain=v1 -uall` ban đầu: 6 tracked modified, 16 untracked, 0 staged; `git diff --check` thoát mã 0. Warning `S003/sign.json` CRLF sẽ đổi LF khi Git thao tác là **cảnh báo chuẩn hóa dòng**, không phải lỗi kiểm tra; không đổi cấu hình hay file. Không có `tatus --short`, backup `.blend1`, video tham chiếu riêng tư, `node_modules` hoặc asset web sinh ra trong danh sách Git. Hai `references/.gitkeep` có sẵn là placeholder, không phải media. `.gitignore:49` bỏ qua video owner-provided trong `references/`; không force-add.

Trong audit đã tạo thêm **23 diagnostic JSON** dưới TASK-0014B và báo cáo này; đây là phần ngoài 22 file bàn giao đã được task cho phép. Không dùng `git add`; chủ dự án phải chọn riêng nếu muốn đưa bất kỳ diagnostic nào vào commit.

## 3. Kiểm kê đúng 22 file

Trạng thái gốc chi tiết, kích thước và SHA-256 từng file: [inventory.json](artifacts/TASK-0014B/inventory.json). Mọi file dưới đây tồn tại và hash vẫn giữ nguyên sau các phép thử.

| Nhóm | Đường dẫn repo-relative | Trạng thái lúc bắt đầu |
|---|---|---|
| S002 | `blender/working/signs/S002/S002.blend` | mới |
| S002 | `blender/working/signs/S002/S002_base.blend` | mới |
| S002 | `blender/animation-specs/S002_MAIN.json` | mới |
| S002 | `blender/working/signs/S002/sign.json` | sửa tracked |
| S002 | `assets/exports/signs/staging/S002-technical-draft.glb` | mới |
| S002 | `blender/scripts/build_sign_animation.py` | sửa tracked |
| S002 | `blender/scripts/sign_pose_utils.py` | sửa tracked |
| S002 | `blender/scripts/test_sign_pose_utils.py` | sửa tracked |
| S002 | `docs/contracts/sign-motion-spec.schema.json` | sửa tracked |
| S002 | `docs/reports/TASK-0012B-s002-motion-rebuild.md` | mới |
| S003 | `blender/working/signs/S003/S003.blend` | mới |
| S003 | `blender/animation-specs/S003_MAIN.json` | mới |
| S003 | `blender/working/signs/S003/sign.json` | sửa tracked |
| S003 | `assets/exports/signs/S003.glb` | mới |
| S003 | `assets/exports/signs/staging/S003-technical-draft.glb` | mới |
| S003 | `blender/working/signs/S003/polish_rubbing_cycles.py` | mới |
| S003 | `blender/working/signs/S003/reference-analysis.md` | mới |
| S003 | `docs/reports/TASK-0013F-s003-final-motion-polish.md` | mới |
| Review | `blender/working/signs/S002/reference-analysis.md` | mới |
| Review | `docs/reports/artifacts/TASK-0012B/s002-cam-on-rebuild-720p.mp4` | mới |
| Review | `docs/reports/artifacts/TASK-0013F/s003-xin-loi-final-motion-polish-720p.mp4` | mới |
| Review | `docs/reports/artifacts/TASK-0013F/s003-hand-rubbing-final-closeup-720p.mp4` | mới |

## 4. SHA-256 và thời lượng đã đối chiếu

| File | SHA-256 hiện tại = audit nguồn | Kích thước |
|---|---|---:|
| `S002/S002.blend` | `22C64DCF9CBEB06D5B73A5B74C66951EB196F949C65EE06743DAB299387AD2A2` | 2,419,584 B |
| `S002/S002_base.blend` | `2C517D2ADB4679976C13D47E168816B60BFD3E87DA51D2336C9C8FEF82F68B2C` | 2,393,701 B |
| `S002_MAIN.json` | `61EB68CF53904F6594AA4AF24EF28402052B42B7BFF2992A6EF16DFF297CE7CD` | 115,812 B |
| `S002-technical-draft.glb` | `E2D56C320A35610BF52AA1A55AFADFB2CA3F1FEC82D3455F97B9BD11F2D63A9E` | 2,349,336 B |
| `S003/S003.blend` | `3AD1DC3753C962DD9C0D595349946E4EBBC0DD833E80F365362D5C407FC50876` | 2,415,243 B |
| `S003_MAIN.json` | `B985AC681C667F33B1A21BA80F0A32BA4870CFAA16A8F2DA1ACCEDF5D5561CC3` | 181,065 B |
| Hai `S003.glb` | `B9CB52E85303E17A2826E7746781A0D64C9A20F5174CBB7D7E810AF7182A16B0` | mỗi file 2,347,316 B |
| S002 preview | `248D99FB7757115EB0600A39F4919DF3BC35C2938A5721A9CE9CA1EA103D19BF` | 158,975 B |
| S003 toàn cảnh | `1E876956898369DA28B80E67CDB38DC00F6A64F397396B561392A32D079EEC54` | 420,207 B |
| S003 cận cảnh | `CF694C34B4A76E091A575A7C2F6D02583C51E444AD5648257749B5C550F3206E` | 226,484 B |

`ffprobe` xác nhận ba MP4 lần lượt 1280×720, 30 FPS, 66/72/37 frame, thời lượng 2,2/2,4/1,2333 giây. Không xem nội dung video trực quan trong task này.

## 5. Spec S002, S003 và tương thích S001

Validator `validate-sign-motion-spec.mjs` với schema kết hợp: S002 **PASS** 29 pose/66 frame; S003 **PASS** 42 pose/72 frame; S001 hiện có **PASS** 9 pose/60 frame. S002 spec có `finger_adduction_degrees`, được schema và `build_sign_animation.py` + `sign_pose_utils.py` mới hỗ trợ. S003 không đòi tool/schema cũ không có; dùng cùng bộ dựng thành công. Node unit test spec 3/3 PASS. Điều này kiểm tra tương thích cấu trúc và dựng, không xác minh ý nghĩa ngôn ngữ.

## 6. Blender, rig và Action

Blender **5.2.4 LTS**; MPFB khởi tạo (build 20261010). Validator `validate_sign_animation.py` trên bản sao tạm của hai nguồn: mỗi bản 14 check kỹ thuật PASS, 137 bone, hierarchy/binding hash và Master Avatar v1.0.0 khớp, sáu core NMM tồn tại, NMM trung tính ở frame 1. S002: `S002_MAIN`, frame 1–66, 30 FPS, 129 bone curves và 6 morph curves. S003: `S003_MAIN`, frame 1–72, 30 FPS, 117 bone curves và 6 morph curves. Object/KEY slots thực sự gắn đúng armature/morph trong cả hai file. Kiểm tra pose utility Blender 8/8 PASS, gồm adduction độc lập với flexion. Linguistic review luôn **NOT TESTED**.

## 7. Rebuild bằng tooling kết hợp

Chạy `build_sign_animation.py` trên **bản sao temp**, output `.blend` cũng ở temp: S002 từ `S002_base.blend`, S003 từ bản sao `S003.blend` với `--overwrite-action`; cả hai PASS. Bản S003 cuối được dùng làm nền rig rồi dựng lại Action, nên phép thử này xác nhận spec + tooling tái tạo Action hiện có, không tái tạo lịch sử chỉnh sửa trước TASK-0013F từ đầu. Hai bản rebuilt đều qua Blender validator.

So sánh final/rebuilt: cùng frame range, FPS, tên Action, 2 binding, số/đường dẫn/key count mọi channel. Lấy mẫu ma trận 137 bone và NMM ở **7 frame S002** (1,10,23,35,40,50,66) và **11 frame S003** (1,10,20,26,32,38,44,50,56,62,72); không có phần tử ma trận lệch trên `1e-6`, NMM không lệch. [rebuild-comparison.json](artifacts/TASK-0014B/rebuild-comparison.json) cùng bốn file `*-samples.json` lưu chứng cứ. Đây là mẫu rời rạc, không là đối chiếu liên tục mọi frame hoặc xác minh hình học bằng mắt.

Hồi quy S001: dựng lại `S001_MAIN` từ `S001_base.blend` bằng cùng tooling PASS (117 bone/6 morph curves); rebuilt qua Blender validator. Không so hình học S001 final với bản gốc vì S001 có lịch sử refinement riêng; phạm vi ở đây chỉ xác nhận tooling vẫn dựng được spec hiện có.

## 8. GLB và Khronos

Ba lượt `validate-sign-draft.mjs` đều **PASS 10/10**: GLB 2.0, mesh, một skin/137 joint, clip đúng, bilateral arm controls, sáu core NMM, duration dương và Khronos 0 lỗi/0 warning (1 info). S002 staging `S002_MAIN` dài 2,2 s; S003 staging và canonical `S003_MAIN` dài 2,4 s. Hai S003 export trùng SHA-256. Không xuất GLB mới, không ghi đè bản final. Browser playback **NOT TESTED** vì integrator phụ trách frontend.

## 9. Metadata và sign package

`validate-sign-package.mjs` PASS cho S001–S006; schema/identity/đường dẫn nguồn-preview các gói đạt. S003 `0.5.0-draft`: `animation_file`, canonical `export_file`, preview đều tồn tại. S002 `0.2.0-rebuild-draft`, identity `REFERENCE_READY`: `export_file=null` nên package check ghi `glb_export: NOT YET TESTED`; staging GLB tồn tại và được kiểm riêng. Đây là trạng thái staging đã chủ ý, **chưa phải production export**. Cả hai metadata giữ technical/linguistic review `NOT YET TESTED`; S003 source verification cũng `NOT YET TESTED`.

Metadata/spec có **chuỗi đường dẫn tương đối** tới video tham chiếu riêng tư, nhưng không có file video trong worktree hay danh sách 22 file. Chủ dự án cần xác nhận có chấp nhận các chuỗi đường dẫn này trong bản Git công khai không. [metadata-audit.json](artifacts/TASK-0014B/metadata-audit.json) ghi chi tiết; không chứa media riêng tư.

## 10. Ma trận kiểm tra thực chạy

| Kiểm tra | Kết quả | Evidence |
|---|---|---|
| 22 file, trạng thái Git, 10 file S002 đối chiếu commit, hash source | **PASS** | `inventory.json`; hash 22/22 không đổi sau test |
| Spec S001/S002/S003 | **PASS** | `s001/s002/s003-spec-validation.json` |
| Blender final S002/S003, rig, Action, NMM frame 1 | **PASS** | `s002/s003-blender-validation.json`; `*-final-samples.json` |
| Rebuild S002/S003 và so mẫu | **PASS** | `s002/s003-rebuild.json`; `rebuild-comparison.json` |
| S001 rebuild hồi quy | **PASS** | `s001-rebuild.json`; `s001-rebuilt-validation.json` |
| Pose utility Blender / Node spec tests | **PASS** 8/8, 3/3 | `pose-utils-tests.json`; terminal Node test |
| Ba GLB + Khronos | **PASS** 10/10 mỗi file | `s002-glb-validation.json`, hai `s003-*-glb-validation.json` |
| Package S001–S006 | **PASS** cấu trúc; S002 production export **NOT TESTED** | `sign-package-validation.json`; `metadata-audit.json` |
| Visual owner, linguistic, browser playback, remote GitHub | **NOT TESTED** | Ngoài phạm vi validation kỹ thuật |

## 11. Môi trường, phương pháp và lệnh đã chạy

- Node `v24.14.1`, npm `11.12.1`; Ajv `8.20.0`, gltf-validator `2.0.0-dev.3.10` đọc từ dependency tree có sẵn. Worktree handoff không có `node_modules`; đã sao chép **chỉ script validator** vào `C:\Users\admin\AppData\Local\Temp\TASK-0014B-cdd509be815342a583e6ef8e7d81bcd1`, tạo junction temp tới dependency có sẵn và tới thư mục handoff để script đọc đúng dữ liệu. Không cài package, không sửa worktree khác. Mọi output được truyền `--report`/`--output` về TASK-0014B.
- Blender mở **bản sao tạm**; input/output rebuild, script lấy mẫu đều ở temp hoặc diagnostic được cho phép. Hash 22 file gốc được so lại sau toàn bộ test và không đổi.

Các lệnh đại diện thực sự chạy (mỗi sign/output dùng path tương ứng):

```text
git status --porcelain=v1 -uall
git diff --check
git diff --cached --name-only
git check-ignore -v <private-reference-paths>
node <temp>/tools/validate-sign-motion-spec.mjs --spec blender/animation-specs/S002_MAIN.json --report docs/reports/artifacts/TASK-0014B/s002-spec-validation.json
node <temp>/tools/validate-sign-draft.mjs --sign-id S002 --clip S002_MAIN --asset assets/exports/signs/staging/S002-technical-draft.glb --report docs/reports/artifacts/TASK-0014B/s002-glb-validation.json
node <temp>/tools/validate-sign-package.mjs --report docs/reports/artifacts/TASK-0014B/sign-package-validation.json
node --test <temp>/tools/tests/validate-sign-motion-spec.test.mjs
blender.exe --background <temp>/S002-final.blend --python blender/scripts/validate_sign_animation.py -- --sign-id S002 --expected-clip S002_MAIN --output docs/reports/artifacts/TASK-0014B/s002-blender-validation.json
blender.exe --background <temp>/S002-base.blend --python blender/scripts/build_sign_animation.py -- --spec blender/animation-specs/S002_MAIN.json --pose-library blender/poses/technical-hand-poses.json --output-blend <temp>/S002-rebuilt.blend --report docs/reports/artifacts/TASK-0014B/s002-rebuild.json --overwrite-action
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames,duration -of json <each preview MP4>
```

## 12. File được tạo và khả năng tái kiểm

Tạo **chỉ** `docs/reports/TASK-0014B-combined-handoff-validation.md` và 23 file JSON mới trong `docs/reports/artifacts/TASK-0014B/`. Toàn bộ Blend rebuild và script so mẫu nằm ngoài repo tại temp path trên. Không có export/video mới. Báo cáo dựa trên diagnostic JSON hiện tại; không dùng lại nhãn PASS lịch sử để thay cho phép kiểm chưa chạy.

## 13. Thiếu phụ thuộc

Không thiếu phụ thuộc để validate và rebuild trong môi trường hiện tại: Blender 5.2.4, MPFB, pose library, schema, Node Ajv/gltf-validator đã được dùng thực tế. **Handoff worktree tự nó chưa có `node_modules`**; integrator cần dependency tree phù hợp hoặc cài đặt theo lockfile trước khi chạy Node validators. Video tham chiếu riêng tư không có trong repo, đúng quy định; muốn đánh giá động tác gốc cần quyền truy cập riêng ngoài Git.

## 14. Rủi ro và đề xuất commit

**Có thể commit như gói kỹ thuật draft sau khi chủ dự án chấp nhận hai điểm dưới đây; chưa nên coi là bản production/linguistic được duyệt:**

1. S002 metadata `export_file=null` và `REFERENCE_READY`, dù staging GLB PASS. Điều này nhất quán với việc chưa promote runtime export, nhưng người tích hợp phải biết app chưa thể lấy S002 qua canonical metadata export.
2. `review_notes` trong `S003/sign.json` có **46 dấu `?` thay ký tự tiếng Việt**, làm ghi chú khó đọc. Đây là lỗi văn bản hiện hữu trong file đã lắp ráp; không ảnh hưởng schema/Action/GLB. Nên sửa trước commit nếu báo cáo/metadata được dùng để bàn giao cho người khác; TASK-0014B không được phép sửa. Hai metadata/spec cũng chứa chuỗi đường dẫn tương đối của private reference, dù không có file media.

Không thấy regression kỹ thuật hay file ngoài 22. Validator không đánh giá chất lượng hình ảnh, độ đúng chuyển động theo video gốc, semantic/NMM, tình trạng GitHub remote, hay app browser. Khả năng “safe to commit” chỉ áp dụng cho **technical handoff** trong phạm vi local sau owner review; không cấp quyền stage/push/merge.

## 15. Phạm vi Git cuối và an toàn

Lúc bắt đầu: 6 modified tracked + 16 untracked = đúng 22 file. Sau audit: vẫn 6 modified tracked, 16 untracked handoff, cộng 23 diagnostic JSON + báo cáo untracked; 0 staged. Không chạm `active-3d`, `s002-main-integration`, repo chính hoặc policy worktree. Hash nguồn 22/22 không đổi; warning CRLF/LF của S003 metadata không làm `git diff --check` fail. Không chạy `git add`, commit, push, pull, fetch, merge, branch creation/switch, restore, reset, clean, stash hoặc worktree operation.

## 16. Checklist duyệt thủ công và bước tiếp

- [ ] Xem ba preview MP4; xác nhận bản S003 TASK-0013F cuối và S002 về mặt hình ảnh.
- [ ] Chấp nhận việc S002 chỉ có staging GLB/`export_file=null`, hoặc giao integrator quyết định promote ở task riêng.
- [ ] Quyết định sửa `review_notes` S003 và có chấp nhận chuỗi private reference path trong metadata/spec trên GitHub không.
- [ ] Duyệt ngôn ngữ độc lập; giữ `NOT YET TESTED` tới khi có bằng chứng.
- [ ] Trong task được cấp phép riêng, stage **đúng 22 path** theo `inventory.json`; quyết định có đưa báo cáo TASK-0014B/diagnostics vào commit không. Xem staged diff và status trước commit. Push/PR/merge cần cổng phê duyệt riêng.

**WAITING_FOR_OWNER_REVIEW**