import { BookOpen, Compass, HelpCircle, History } from 'lucide-react';

export type ActiveTab = 'divine' | 'history' | 'library';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  historyCount: number;
  onOpenGuide: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  historyCount,
  onOpenGuide,
}: HeaderProps) {
  const navItems: {
    id: ActiveTab;
    label: string;
    icon: typeof Compass;
    badge?: number;
  }[] = [
    { id: 'divine', label: 'Lập Quẻ', icon: Compass },
    {
      id: 'history',
      label: 'Chiêm Nghiệm',
      icon: History,
      badge: historyCount > 0 ? historyCount : undefined,
    },
    { id: 'library', label: '64 Quẻ', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#F8F5F0]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('divine')}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
        >
          <span
            className="seal-stamp flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-base font-bold leading-none select-none"
            aria-hidden="true"
          >
            易
          </span>
          <div>
            <p className="font-classical text-base font-bold tracking-tight text-[#1C1917] sm:text-lg">
              Kinh Dịch Nghĩa Lý Học
            </p>
            <p className="hidden text-[11px] tracking-wide text-[#57534E] sm:block">
              Chu Hy · Vương Bật · Trình Di
            </p>
          </div>
        </button>

        <nav
          className="flex items-center gap-1 sm:gap-1.5"
          aria-label="Điều hướng chính"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                  isActive
                    ? 'bg-[#1C1917] text-[#F8F5F0] shadow-xs'
                    : 'text-[#57534E] hover:bg-[#ECE4D7] hover:text-[#1C1917]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden xs:inline sm:inline">{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      isActive
                        ? 'bg-[#991B1B] text-white'
                        : 'bg-[#E5DDD0] text-[#1C1917]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1 rounded-md border border-[#D8CFC0] bg-[#FFFDF9] px-2.5 py-1.5 text-xs font-medium text-[#92400E] transition-colors hover:border-[#B45309] hover:bg-[#FFFBEB] sm:ml-1"
            title="Cẩm nang 2 phút đọc quẻ cho người mới"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Hướng dẫn 2 phút</span>
            <span className="md:hidden">Hướng dẫn</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
