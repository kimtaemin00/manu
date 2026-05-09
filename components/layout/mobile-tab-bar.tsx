'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/', label: '홈' },
  { href: '/fixtures', label: '일정' },
  { href: '/news', label: '뉴스' },
  { href: '/community', label: '커뮤니티' },
  { href: '/squad', label: '스쿼드' },
];

function isTabActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 rounded-full border border-border-soft/80 bg-app-bg-soft/75 p-1 md:flex">
      {tabs.map((tab) => {
        const isActive = isTabActive(pathname, tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${
              isActive
                ? 'border-mu-red/25 bg-mu-red text-white shadow-[0_10px_20px_rgba(218,41,28,0.18)]'
                : 'border-transparent text-text-secondary hover:border-border-soft hover:bg-white hover:text-mu-red-dark'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 md:hidden">
      <div className="mx-auto w-full max-w-lg px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3">
        <div className="grid grid-cols-5 gap-1.5 rounded-card border border-border-soft/90 bg-white/95 p-2 shadow-[0_-14px_36px_rgba(48,36,30,0.14)] backdrop-blur-xl">
          {tabs.map((tab) => {
            const isActive = isTabActive(pathname, tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex min-h-[3.35rem] flex-col items-center justify-center rounded-lg px-1.5 py-2 text-xs font-semibold ${
                  isActive
                    ? 'bg-mu-red/10 text-mu-red-dark shadow-[inset_0_0_0_1px_rgba(218,41,28,0.18)]'
                    : 'text-text-muted active:bg-surface-elevated/80 active:text-text-secondary'
                }`}
              >
                <span
                  className={`mb-1 h-1 w-5 rounded-full ${
                    isActive ? 'bg-mu-red shadow-[0_0_12px_rgba(218,41,28,0.45)]' : 'bg-transparent'
                  }`}
                />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
