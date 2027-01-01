import { useEffect } from 'react';
import { BookOpen, Compass, HelpCircle, Scale, Sparkles, X } from 'lucide-react';

interface BeginnerGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function BeginnerGuideModal({ open, onClose }: BeginnerGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xl sm:p-8 space-y-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#ECE4D7] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              Dành cho người mới bắt đầu
            </p>
            <h2
              id="guide-modal-title"
              className="mt-1 font-classical text-2xl font-bold text-[#1C1917]"
            >
              Cẩm Nang 2 Phút Đọc Quẻ Không Bị Rối
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#78716C] hover:bg-[#F2ECE2] hover:text-[#1C1917]"
            aria-label="Đóng hướng dẫn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#44403C]">
          Bạn <strong>không cần nhớ thuộc lòng 64 quẻ hay từ Hán-Việt</strong>. Hãy xem
          một quẻ Kinh Dịch như một buổi tự vấn có hệ thống gồm <strong>3 bước đơn giản</strong>:
        </p>

        <div className="space-y-3.5">
          <div className="rounded-xl border border-[#991B1B]/25 bg-[#FDF8F6] p-4 flex gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#991B1B] text-white">
              <Compass className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 className="font-classical text-base font-bold text-[#1C1917]">
                Bước 1: Đọc đúng 1–2 câu trọng tâm nhất (Chu Hy)
              </h3>
              <p className="text-xs leading-relaxed text-[#44403C]">
                Một quẻ có nhiều dòng chữ dễ gây loạn. Hệ thống tự áp dụng quy tắc Chu Hy
                để <strong>lọc ra đúng 1–2 lời khuyên quan trọng nhất</strong> ứng với câu
                hỏi của bạn lúc này. Bạn chỉ cần tập trung vào phần đó trước tiên.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#B45309]/25 bg-[#FFFBEB] p-4 flex gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B45309] text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 className="font-classical text-base font-bold text-[#1C1917]">
                Bước 2: Nhìn bức tranh lớn của cả giai đoạn (Vương Bật)
              </h3>
              <p className="text-xs leading-relaxed text-[#44403C]">
                Bước 1 nói về <em>chuyện đang xảy ra trước mắt</em>, còn Bước 2 nhắc bạn{' '}
                <em>quy luật chung của cả giai đoạn</em> (thông qua Chủ hào). Biết bức tranh
                lớn giúp bạn xử lý việc nhỏ mà không đi lệch hướng lớn.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#1E4D40]/25 bg-[#F3F8F6] p-4 flex gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E4D40] text-white">
              <Scale className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 className="font-classical text-base font-bold text-[#1C1917]">
                Bước 3: Soi lại thế đứng của chính mình (Trình Di)
              </h3>
              <p className="text-xs leading-relaxed text-[#44403C]">
                Hệ thống tự dịch các khái niệm cổ sang 4 câu hỏi đời thường:{' '}
                <em>Bạn có đang đứng đúng vai trò? Có giữ được cân bằng? Có ai hỗ trợ? Quan
                hệ xung quanh thuận hay dễ va chạm?</em> Cuối cùng là 3 câu hỏi tự ngẫm để
                bạn tự tìm ra quyết định sáng suốt nhất.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-4 space-y-2 text-xs text-[#44403C]">
          <p className="flex items-center gap-1.5 font-semibold text-[#1C1917]">
            <Sparkles className="h-4 w-4 text-[#B45309]" />
            <span>3 mẹo dùng app thật nhẹ nhàng cho người mới:</span>
          </p>
          <ul className="list-disc space-y-1 pl-5 leading-relaxed">
            <li>
              Giữ chế độ <strong>“Dễ hiểu (Người mới)”</strong> ở màn hình kết quả để đọc{' '}
              <em>Tóm tắt đời thường</em> trước rồi mới mở từng bước một.
            </li>
            <li>
              Thấy từ chuyên môn nào có <u>gạch chân nét đứt</u> (như <em>Đương vị</em>,{' '}
              <em>Chủ hào</em>...), chỉ cần <strong>chạm hoặc di chuột vào</strong> để xem
              giải thích ngay lập tức.
            </li>
            <li>
              Muốn liên hệ sát vào câu chuyện riêng của bạn? Nhấn nút{' '}
              <strong>“Chép Prompt hỏi AI”</strong> rồi dán sang Gemini hoặc ChatGPT — app
              đã đóng gói sẵn trọn bộ dữ liệu quẻ cho bạn.
            </li>
          </ul>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#78716C]">
            <HelpCircle className="h-3.5 w-3.5" />
            Bạn có thể mở lại hướng dẫn này bất cứ lúc nào trên thanh tiêu đề.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#1C1917] px-5 py-2 text-sm font-semibold text-[#F8F5F0] hover:bg-[#292524]"
          >
            Đã hiểu, bắt đầu thôi
          </button>
        </div>
      </div>
    </div>
  );
}
