export type GlossaryKey =
  | 'ban_quai'
  | 'chi_quai'
  | 'ho_quai'
  | 'hao_dong'
  | 'thoan_tu'
  | 'hao_tu'
  | 'dai_tuong'
  | 'chu_hao'
  | 'khao_bien_chiem'
  | 'duong_vi'
  | 'dac_trung'
  | 'tuong_ung'
  | 'thua_cuong'
  | 'thua_duong'
  | 'ty';

export interface GlossaryEntry {
  key: GlossaryKey;
  term: string;
  plainTitle: string;
  shortMeaning: string;
  example: string;
}

export const GLOSSARY: Record<GlossaryKey, GlossaryEntry> = {
  ban_quai: {
    key: 'ban_quai',
    term: 'Bản quái',
    plainTitle: 'Bức tranh tình thế hiện tại',
    shortMeaning:
      'Quẻ gốc được lập trực tiếp từ 6 lần gieo đồng xu, phản ánh bối cảnh và nền tảng của sự việc ngay lúc này.',
    example:
      'Giống như bản chụp X-quang cho thấy tình trạng thực tế ở thời điểm bạn đặt câu hỏi.',
  },
  chi_quai: {
    key: 'chi_quai',
    term: 'Chi quái (Quẻ biến)',
    plainTitle: 'Xu hướng chuyển biến sắp tới',
    shortMeaning:
      'Quẻ mới hình thành khi các hào động đổi cực (Dương thành Âm hoặc ngược lại), gợi ý hướng vận động của tình thế.',
    example:
      'Nếu Bản quái là “thời tiết sáng nay”, thì Chi quái là “dự báo chiều nay trời đang chuyển sang trạng thái gì”.',
  },
  ho_quai: {
    key: 'ho_quai',
    term: 'Hỗ quái',
    plainTitle: 'Mạch ngầm ẩn bên trong sự việc',
    shortMeaning:
      'Quẻ phụ rút ra từ các hào giữa (2-3-4 và 3-4-5) của Bản quái, giúp thấy động lực ẩn sâu bên trong hoàn cảnh.',
    example:
      'Người mới không bắt buộc phải đọc Hỗ quái ngay; chỉ cần xem thêm khi muốn hiểu nguyên nhân sâu xa.',
  },
  hao_dong: {
    key: 'hao_dong',
    term: 'Hào động',
    plainTitle: 'Điểm đang biến chuyển mạnh nhất',
    shortMeaning:
      'Hào gieo ra tổng 6 (Lão Âm ×) hoặc 9 (Lão Dương ○) — báo hiệu khía cạnh đang thay đổi và cần bạn tập trung chú ý.',
    example:
      'Trong một kế hoạch gồm 6 bước, hào động chính là khâu đang phát sinh bước ngoặt.',
  },
  thoan_tu: {
    key: 'thoan_tu',
    term: 'Thoán từ (Quẻ từ)',
    plainTitle: 'Thông điệp tổng quát của cả quẻ',
    shortMeaning:
      'Đoạn lời kinh ngắn tóm tắt tinh thần chung và nhận định bao quát cho toàn bộ một quẻ.',
    example:
      'Giống như phần tóm tắt bìa sau của một cuốn sách trước khi đọc chi tiết từng chương.',
  },
  hao_tu: {
    key: 'hao_tu',
    term: 'Hào từ',
    plainTitle: 'Lời khuyên cho một tình huống cụ thể',
    shortMeaning:
      'Lời kinh riêng ứng với từng nấc vị trí từ Hào 1 (mới bắt đầu) đến Hào 6 (đã đi đến cuối chu kỳ).',
    example:
      'Cùng một bối cảnh, người mới khởi sự (Hào 1) và người ở vị trí điều hành (Hào 5) sẽ có cách xử sự khác nhau.',
  },
  dai_tuong: {
    key: 'dai_tuong',
    term: 'Đại Tượng truyện',
    plainTitle: 'Bài học ứng xử từ hình ảnh thiên nhiên',
    shortMeaning:
      'Lời khuyên thực hành của người quân tử rút ra từ hình ảnh hai yếu tố tự nhiên tạo nên quẻ (Trời, Đất, Nước, Lửa, Núi, Sấm, Gió, Đầm).',
    example:
      'Quẻ Khiêm có hình ảnh “Núi ẩn dưới Đất” ➔ nhắc ta có thực tài cũng nên giữ thái độ khiêm nhường.',
  },
  chu_hao: {
    key: 'chu_hao',
    term: 'Chủ hào',
    plainTitle: 'Hào giữ vai trò “linh hồn” của cả quẻ',
    shortMeaning:
      'Theo học giả Vương Bật, mỗi quẻ thường có một hào cốt lõi nhất định hình luật chơi và tinh thần chung của cả giai đoạn.',
    example:
      'Hào động cho biết chuyện gấp trước mắt, còn Chủ hào nhắc bạn nguyên tắc lớn không được đánh mất.',
  },
  khao_bien_chiem: {
    key: 'khao_bien_chiem',
    term: 'Khảo biến chiêm (Chu Hy)',
    plainTitle: 'Quy tắc lọc ra 1–2 câu cần đọc nhất',
    shortMeaning:
      '7 quy tắc của Chu Hy dựa trên số lượng hào động (từ 0 đến 6) để khoanh đúng 1–2 lời kinh trọng tâm, tránh đọc lan man gây rối.',
    example:
      'Thay vì phải đọc hết 12 hào của cả quẻ gốc lẫn quẻ biến, quy tắc này chỉ thẳng đúng câu cần đọc nhất.',
  },
  duong_vi: {
    key: 'duong_vi',
    term: 'Đương vị (Chính vị)',
    plainTitle: 'Có đang đứng đúng vai trò của mình không?',
    shortMeaning:
      'Hào Dương (chủ động) ở vị trí lẻ (1, 3, 5) hoặc Hào Âm (mềm mỏng) ở vị trí chẵn (2, 4, 6) là đứng đúng sở trường, hợp lẽ.',
    example:
      'Giống như người có năng lực và thẩm quyền khớp đúng với chiếc ghế mình đang ngồi.',
  },
  dac_trung: {
    key: 'dac_trung',
    term: 'Đắc trung',
    plainTitle: 'Giữ được sự cân bằng, không thái quá',
    shortMeaning:
      'Hào nằm ở vị trí chính giữa (Hào 2 hoặc Hào 5) — biểu thị khả năng giữ chừng mực trung dung, rất quý trong Nghĩa lý học.',
    example:
      'Không quá nóng vội lao lên, cũng không quá rụt rè bỏ lỡ cơ hội.',
  },
  tuong_ung: {
    key: 'tuong_ung',
    term: 'Tương ứng',
    plainTitle: 'Có người đồng cảm, hỗ trợ từ bên ngoài không?',
    shortMeaning:
      'Xét cặp vị trí đối xứng (1–4, 2–5, 3–6). Nếu một Âm một Dương là “Có ứng” (dễ tìm được trợ lực); nếu giống nhau là “Vô ứng” (cần tự lực).',
    example:
      '“Có ứng” giống như đề xuất của bạn gặp đúng cấp trên hoặc đối tác sẵn sàng lắng nghe và ủng hộ.',
  },
  thua_cuong: {
    key: 'thua_cuong',
    term: 'Thừa cương (乘剛)',
    plainTitle: 'Thế mềm đứng trên thế mạnh (cần khéo léo)',
    shortMeaning:
      'Hào Âm nằm ngay trên Hào Dương mạnh hơn bên dưới — dễ gặp phản kháng hoặc khó điều phối nếu dùng lối áp đặt.',
    example:
      'Như quản lý mới dẫn dắt một chuyên gia rất cá tính bên dưới: cần tôn trọng và lắng nghe thay vì ra lệnh cứng nhắc.',
  },
  thua_duong: {
    key: 'thua_duong',
    term: 'Thừa dương (承陽)',
    plainTitle: 'Mềm mỏng nâng đỡ người mạnh phía trên',
    shortMeaning:
      'Hào Âm nằm ngay dưới Hào Dương phía trên — biểu thị sự phối hợp thuận lẽ, dễ nhận được sự tin cậy và nâng đỡ.',
    example:
      'Như người cộng sự khéo léo hỗ trợ đúng lúc cho người lãnh đạo quyết đoán.',
  },
  ty: {
    key: 'ty',
    term: 'Tỷ (比)',
    plainTitle: 'Quan hệ với những người sát cạnh bạn',
    shortMeaning:
      'Đánh giá độ hòa hợp với hào liền trên và liền dưới. Khác cực (Âm–Dương) thường dễ bổ trợ nhau; cùng cực dễ va chạm hoặc thiếu sức bật.',
    example:
      'Phản ánh bầu không khí làm việc với đồng nghiệp trực tiếp hoặc người thân ngay bên cạnh.',
  },
};
