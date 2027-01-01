# Kinh Dịch Nghĩa Lý Học

Ứng dụng web tĩnh (Static SPA, 100% client-side) phục vụ tự học và chiêm nghiệm Kinh Dịch theo trường phái **Nghĩa lý học**, kết hợp cơ chế gieo quẻ 3 đồng xu và quy trình luận giải phân tầng 3 lớp:

1. **Tầng 1 — Chu Hy ("Chỉ điểm"):** Cài đặt trọn vẹn 7 quy tắc *Khảo biến chiêm* (0 đến 6 hào động, bao gồm *Dụng Cửu* của Thuần Càn và *Dụng Lục* của Thuần Khôn).
2. **Tầng 2 — Vương Bật ("Định khung"):** Xác định *Chủ hào* & *Đại Tượng* của Bản quái và đối chiếu thông minh với hào trọng tâm của Chu Hy.
3. **Tầng 3 — Trình Di ("Giảng nghĩa & Soi chiếu quan hệ"):** Tự động tính toán *Đương vị*, *Đắc trung*, *Tương ứng* (1-4, 2-5, 3-6), *Thừa / Thừa / Tỷ* và sinh 3 câu hỏi tự vấn đạo lý.

## Phát triển cục bộ

```bash
npm install
npm test        # Chạy bộ kiểm thử 64 quẻ & engine 3 tầng
npm run dev     # Chạy môi trường phát triển
npm run build   # Kiểm tra TypeScript và đóng gói tĩnh tại dist/
```

## Triển khai lên GitHub Pages

1. Đẩy mã nguồn lên nhánh `main` của repository GitHub.
2. Vào **Settings ➔ Pages ➔ Build and deployment ➔ Source**, chọn **GitHub Actions**.
3. Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) sẽ tự động chạy kiểm thử, build và triển khai lên GitHub Pages mỗi khi có commit mới lên `main`.
