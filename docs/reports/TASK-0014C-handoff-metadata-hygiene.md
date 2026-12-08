# TASK-0014C — Sửa ghi chú metadata S003 trước bàn giao Git

- Ngày/múi giờ: 2026-12-01, Asia/Saigon.
- Worktree: `E:\University\Semester_7\HCI\BTL-worktrees\s002-s003-handoff`; branch `feat/s002-s003-handoff`; HEAD `a7584a38854e2875e86cf0aa494ad5cb531ea4ed`.
- Phạm vi: chỉ sửa `blender/working/signs/S003/sign.json` và tạo báo cáo này. Không sửa source animation, GLB, S002 metadata hoặc worktree khác.
- Trạng thái: **PASS** về vệ sinh metadata và kiểm tra package; **WAITING_FOR_OWNER_REVIEW** trước mọi Git staging/publication.

## Tóm tắt và hiện trạng ban đầu

TASK-0014B đã kiểm tra đủ 22 file bàn giao và phát hiện `review.review_notes` của S003 có **46 dấu `?`** thay chữ tiếng Việt. File trước sửa dài 2.377 byte, SHA-256 `61D0B37F729CB69D6C106854BF92716C14311834923647709C8DA445FBD60291`, UTF-8 không BOM nhưng có 46 CRLF. Git ban đầu: 6 tracked modified, 40 untracked (22 file handoff cùng báo cáo/chẩn đoán TASK-0014B), 0 staged. S002 `export_file=null` là trạng thái staging chủ ý và nằm ngoài phạm vi sửa.

## Sửa chính xác một trường văn bản

Thay **chỉ** giá trị `review.review_notes` bằng:

> TASK-0013F: Bản nháp kỹ thuật S003 dùng Action S003_MAIN, 72 frame ở 30 FPS và ba chu kỳ cọ lòng bàn tay trong frame 20–56. Chủ dự án đã chấp nhận hình dáng, vị trí và tương tác tay của TASK-0013E về mặt thị giác; nhịp cuối của TASK-0013F vẫn chờ duyệt. Hoạt ảnh sẵn sàng cho đánh giá tích hợp kỹ thuật. Tính đúng ngôn ngữ chưa được xác minh và chưa được phê duyệt làm bài học production.

Căn cứ: `docs/reports/TASK-0013F-s003-final-motion-polish.md` ghi 72 frame/30 FPS, ba vòng 20–32/32–44/44–56, phần hình dáng/vị trí/tương tác tay TASK-0013E đã được chủ dự án xem và chấp nhận về mặt thị giác, nhịp F còn chờ duyệt. Báo cáo TASK-0014B xác nhận Action `S003_MAIN` và trạng thái kỹ thuật/linguistic chưa duyệt. Ghi chú mới không nhận là ký hiệu đã xác minh hoặc bài học đã phê duyệt.

## So sánh trước/sau và bảo toàn metadata

| Thuộc tính | Trước | Sau |
|---|---|---|
| `review.review_notes` | Văn bản lỗi, 46 dấu `?` | Ghi chú tiếng Việt ở trên, 0 dấu `?` |
| Số trường chức năng thay đổi khi so JSON trước/sau | — | **0** |
| `identity.sign_id`, tên, biến thể | S003 / Xin lỗi / Hà Nội | Giữ nguyên |
| `production.animation_version` và clip | `0.5.0-draft`, `S003_MAIN` | Giữ nguyên |
| Blender source, canonical GLB, preview, Master SHA | Theo TASK-0014B | Giữ nguyên |
| Technical/linguistic/source verification | `NOT YET TESTED` | Giữ nguyên |
| Kích thước / SHA-256 | 2.377 B / `61D0B37F729CB69D6C106854BF92716C14311834923647709C8DA445FBD60291` | 2.532 B / `8A92A4F68C450A0ACC9C9395610625629EC25A46E7231BFD2CFE3B4E87BE36ED` |
| BOM / CRLF | Không BOM / 46 CRLF | Không BOM / 0 CRLF (LF) |

Script sửa đã parse JSON trước/sau và so bản sao object sau khi loại đúng `review_notes`; chúng bằng nhau. Sau kiểm tra, đối chiếu hash với `docs/reports/artifacts/TASK-0014B/inventory.json`: **chỉ S003/sign.json đổi**, 21/22 file còn lại giữ nguyên. S002/sign.json vẫn có SHA-256 `0B403E2A404E89EC61E04A298C4689D5F7842EE265D7BD7D8982714988CAD19E`; `export_file=null` không đổi. Đường dẫn S003 source, `assets/exports/signs/S003.glb`, preview và Action vẫn trỏ đến file/clip đã kiểm trong TASK-0014B.

## Kiểm tra đã thực chạy

| Kiểm tra | Kết quả | Chứng cứ |
|---|---|---|
| JSON parse UTF-8 strict, không BOM, LF, ghi chú tiếng Việt đọc được | **PASS** | Python `json.loads`; byte check; 0 dấu `?` trong field |
| Semantic diff trước/sau chỉ `review.review_notes` | **PASS** | So object trực tiếp khi sửa; 0 trường chức năng đổi |
| Hash 21 file còn lại theo TASK-0014B | **PASS** | Python SHA-256 đối chiếu `inventory.json` |
| Sign package S001–S006 | **PASS** | `C:\Users\admin\AppData\Local\Temp\TASK-0014C-dd186543835847ec8ceb8562ee5b18b4\sign-package-validation.json` ngoài repo |
| S002 production export | **NOT YET TESTED** | `export_file=null`, giữ cấu hình staging |
| S003 source provenance; linguistic review | **NOT YET TESTED** | Trạng thái metadata không đổi |
| `git diff --check` | **PASS**, exit 0 | Lệnh Git chỉ đọc |
| Blender rebuild / GLB render / browser / owner visual | **SKIPPED** | Task chỉ sửa ghi chú; TASK-0014B đã kiểm kỹ thuật |

Validator hiện có `tools/validate-sign-package.mjs` chạy từ bản sao script trong thư mục tạm `C:\Users\admin\AppData\Local\Temp\TASK-0014C-dd186543835847ec8ceb8562ee5b18b4`, dùng Ajv `8.20.0` và gltf-validator `2.0.0-dev.3.10` cài **chỉ ở temp**; dữ liệu đầu vào đọc từ worktree bàn giao qua junction temp. Báo cáo JSON ghi **ngoài repository** theo yêu cầu, không ghi đè evidence TASK-0014B. Kết quả từng package S001–S006 PASS; S002 `glb_export: NOT YET TESTED` và S003 `source_reference: NOT YET TESTED` vẫn đúng trạng thái.

Lệnh chính đã chạy:

```text
git status --porcelain=v1 -uall
git branch --show-current
git rev-parse HEAD
python -  # thay đúng review_notes, chuẩn hóa LF, so object JSON và hash
npm install --prefix <TASK-0014C-temp> --no-save --no-package-lock --ignore-scripts --no-audit --no-fund ajv@8.20.0 gltf-validator@2.0.0-dev.3.10
node <TASK-0014C-temp>/tools/validate-sign-package.mjs --report <TASK-0014C-temp>/sign-package-validation.json
git diff --check
git diff -- blender/working/signs/S003/sign.json
git diff --cached --name-only
```

Lượt sửa Python đầu tiên dừng **trước khi ghi file** vì shell pipe làm Unicode thành dấu `?`; lượt sau dùng Unicode escape trong mã lệnh và ghi UTF-8 đúng. Không có thay đổi trung gian lên nguồn.

## Kiểm tra quyền riêng tư

Đã duyệt chuỗi trong `S002/sign.json`, `S003/sign.json`, `S002_MAIN.json`, `S003_MAIN.json`: có **4 chuỗi** chỉ đến video riêng tư dưới đường dẫn **tương đối** `blender/working/signs/S002|S003/references/...`. Không phát hiện đường dẫn tuyệt đối kiểu Windows/macOS, `AppData`, credential hoặc token trong bốn file này. Không có video `.mp4` tham chiếu riêng tư trong worktree; không sao chép hoặc xuất bản media. Những chuỗi tương đối là provenance pointer theo TASK-0014C; nếu chủ dự án muốn xóa cả pointer thì cần task riêng vì ngoài phạm vi sửa.

## Git, giới hạn và checklist chủ dự án

`git diff -- blender/working/signs/S003/sign.json` hiển thị nhiều dòng vì so **toàn bộ bản S003 draft** với placeholder `main`; đó không phải tất cả thay đổi do TASK-0014C. So với snapshot ngay trước task, chỉ trường `review_notes` và CRLF→LF đổi. Không staged. Report này là file mới duy nhất của task trong repo. Không tạo bản sao `_local-review` ở primary vì task cấm truy cập/sửa worktree khác và chỉ cho phép một report tại worktree bàn giao.

Không còn blocker về chữ lỗi hoặc cấu trúc package. Các quyết định còn chờ chủ dự án: chấp nhận S002 staging-only, duyệt hình cuối S003, duyệt ngôn ngữ và phạm vi file stage. Technical handoff **sẵn sàng cho owner-controlled staging** sau khi xem report; không tự nâng thành production approval.

- [ ] Đọc ghi chú S003 mới và xác nhận ngữ nghĩa không vượt TASK-0013F.
- [ ] Chỉ stage file được duyệt trong task Git riêng; kiểm staged diff và hash trước commit.
- [ ] Giữ cổng phê duyệt push/PR/merge tách biệt.

Không chạy `git add`, commit, push, pull, fetch, merge, reset, restore, clean, stash, branch/worktree operation hay publication. **WAITING_FOR_OWNER_REVIEW**.