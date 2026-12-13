# Native animation handoff — S002/S003

TASK-0015J, 2026-12-13. Đây là bản bàn giao nguồn cho Git, chưa đưa vào catalog bài học.

- Owner visual: OWNER_VISUAL_ACCEPTED theo brief TASK-0015J cho Linh/Khang S002 R5, Linh S003 R7-3C, Khang S003 R6-3C.
- Linguistic review: NOT_YET_TESTED. Không gọi là nội dung Ngôn ngữ Ký hiệu Việt Nam đã xác minh.
- Rig gốc từng nhân vật: Linh 91 bone, Khang 293 bone. Không retarget từ Master Avatar.
- Manifest: assets/exports/signs/native/native-animation-manifest.json. Mọi đường dẫn trong manifest là tương đối từ gốc repository.
- S002_MAIN: 60 frame, 30 FPS, 2,0 giây. S003_MAIN: 75 frame, 30 FPS, 2,5 giây, ba chu kỳ xoa.
- GLB Linh dùng VRM, KHR_texture_transform, KHR_materials_unlit; viewer tương lai cần kiểm tra hỗ trợ. GLB Khang không khai báo extension.
- Chrome và Three.js tải, phát bốn GLB. Khang còn sáu cảnh báo track node má ROOT-LTC-CheekL/R không tìm thấy scene target; clip và cổ tay phát được. Không sửa asset đã đóng băng.
- GLB nhúng texture, không có URI ngoài. BLEND không có library, image, movieclip ngoài hoặc text script nhúng trong audit Blender 5.2.4.
- Frontend hiện dùng GLB kỹ thuật khác. Ánh xạ runtime, catalog và lesson metadata cần task tích hợp riêng. Không ghi đè GLB lịch sử S002.glb, S003.glb.

Báo cáo và checksum đầy đủ ở gói TASK-0015J ngoài repository. Chỉ stage đúng 10 tệp trong COMMIT_FILE_LIST.txt sau khi owner duyệt.
