import { ArrowRight, Coins, Hand, HelpCircle, Sparkles } from 'lucide-react';

interface QuestionStepProps {
  question: string;
  onChangeQuestion: (value: string) => void;
  onStartMode: (mode: 'coins' | 'manual') => void;
  onOpenGuide: () => void;
}

const SAMPLE_QUESTIONS = [
  'Trong giai đoạn chuyển việc sắp tới, tôi nên giữ tâm thế và chiến lược hành xử như thế nào?',
  'Với bất đồng hiện tại trong đội nhóm, đâu là thái độ hợp đạo lý nhất để tháo gỡ?',
  'Tôi có nên mở rộng dự án mới lúc này hay tập trung củng cố nền tảng hiện có?',
  'Để cân bằng giữa tham vọng sự nghiệp và bình an gia đình, tôi cần điều chỉnh điều gì?',
];

export function QuestionStep({
  question,
  onChangeQuestion,
  onStartMode,
  onOpenGuide,
}: QuestionStepProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-up">
      {/* Editorial Intro */}
      <section className="text-center space-y-3 pt-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-[#FFFDF9] px-3.5 py-1 text-xs font-medium text-[#78716C]">
          <span>Chu Hy (Chỉ điểm)</span>
          <span className="text-[#D6CCC0]">•</span>
          <span>Vương Bật (Định khung)</span>
          <span className="text-[#D6CCC0]">•</span>
          <span>Trình Di (Giảng nghĩa)</span>
        </div>
        <h1 className="font-classical text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
          Tịnh Tâm &amp; Đặt Câu Hỏi Tự Vấn
        </h1>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#57534E] sm:text-base">
          Trong truyền thống <strong>Nghĩa lý học</strong>, Kinh Dịch không dùng để
          đoán định số mệnh mù quáng, mà là tấm gương soi chiếu thời thế, vị thế và
          đạo lý hành xử của người quân tử.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B45309]/35 bg-[#FFFBEB] px-4 py-1.5 text-xs font-medium text-[#92400E] transition-colors hover:border-[#B45309] hover:bg-[#FEF3C7]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Mới làm quen Kinh Dịch? Xem cẩm nang đọc quẻ trong 2 phút</span>
          </button>
        </div>
      </section>

      {/* Main Question Card */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xs sm:p-8 space-y-6">
        <div className="space-y-2">
          <label
            htmlFor="iching-question"
            className="block font-classical text-base font-semibold text-[#1C1917]"
          >
            Điều bạn đang trăn trở hoặc cần soi chiếu
          </label>
          <textarea
            id="iching-question"
            rows={3}
            value={question}
            onChange={(e) => onChangeQuestion(e.target.value)}
            placeholder="Ví dụ: Trong tình huống hiện tại của công việc/mối quan hệ..., tôi nên giữ nguyên tắc và thái độ ứng xử nào?"
            className="w-full rounded-lg border border-[#D8CFC0] bg-[#F8F5F0]/60 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#991B1B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#991B1B]/15 transition-all"
          />
          <p className="text-xs text-[#78716C]">
            Gợi ý: Bạn có thể để trống nếu muốn gieo một quẻ chiêm nghiệm tổng quan,
            nhưng viết rõ câu hỏi sẽ giúp phần tự vấn ở Tầng 3 (Trình Di) sâu sắc hơn.
          </p>
        </div>

        {/* Scholarly Question Guidance */}
        <div className="rounded-lg border border-[#E5DDD0] bg-[#F8F5F0] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
            <HelpCircle className="h-4 w-4" />
            <span>Nguyên tắc đặt câu hỏi theo tinh thần Nghĩa lý học</span>
          </div>
          <div className="grid gap-3 text-xs leading-relaxed text-[#44403C] sm:grid-cols-2">
            <div className="space-y-1">
              <p className="font-semibold text-[#1E4D40]">Nên hỏi về thời thế &amp; cách hành xử</p>
              <p>
                Tập trung vào vai trò của chính mình: <em>“Tôi nên tiến hay dừng?”</em>,{' '}
                <em>“Tôi cần chú ý sai sót nào?”</em>, <em>“Đạo lý nào phù hợp lúc này?”</em>
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#991B1B]">Tránh hỏi kiểu cầu may / mê tín</p>
              <p>
                Tránh câu hỏi thụ động phó mặc định mệnh như <em>“Có trúng lớn không?”</em>{' '}
                hay gieo lặp lại nhiều lần cùng một việc (<em>“Tái tam độc, độc tắc bất cáo”</em>).
              </p>
            </div>
          </div>
        </div>

        {/* Quick sample prompts */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#78716C]">
            <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
            <span>Câu hỏi mẫu tham khảo (nhấn để chọn nhanh):</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => onChangeQuestion(sample)}
                className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-left text-xs text-[#44403C] transition-colors hover:border-[#B45309]/50 hover:bg-[#FEF9EE] hover:text-[#1C1917]"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Mode selection */}
        <div className="pt-2 border-t border-[#ECE4D7]">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Chọn phương thức lập quẻ 3 đồng xu
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onStartMode('coins')}
              className="group flex flex-col justify-between rounded-xl border-2 border-[#1C1917] bg-[#1C1917] p-5 text-left text-[#F8F5F0] transition-all hover:bg-[#292524]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#991B1B] text-white">
                    <Coins className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#D6CCC0] transition-transform group-hover:translate-x-1" />
                </div>
                <h2 className="font-classical text-lg font-semibold">
                  Gieo 3 đồng xu trực tiếp
                </h2>
                <p className="text-xs leading-relaxed text-[#D6D3D1]">
                  Mô phỏng tung 3 đồng xu cổ (Ngửa = 3đ, Sấp = 2đ) tuần tự từ Hào 1
                  lên Hào 6 hoặc gieo nhanh cả 6 hào.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onStartMode('manual')}
              className="group flex flex-col justify-between rounded-xl border border-[#D8CFC0] bg-[#FAF7F2] p-5 text-left text-[#1C1917] transition-all hover:border-[#B45309] hover:bg-white"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                    <Hand className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#78716C] transition-transform group-hover:translate-x-1" />
                </div>
                <h2 className="font-classical text-lg font-semibold">
                  Nhập kết quả gieo tay ngoài đời
                </h2>
                <p className="text-xs leading-relaxed text-[#57534E]">
                  Tự gieo 3 đồng xu thật ở ngoài rồi chọn kết quả từng hào (6, 7, 8, 9)
                  để hệ thống phân tích 3 tầng.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
