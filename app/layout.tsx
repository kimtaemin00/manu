import type { Metadata } from 'next';

import './globals.css';

import { AuthStatus } from '@/components/auth/auth-status';
import { DesktopNav, MobileTabBar } from '@/components/layout/mobile-tab-bar';

export const metadata: Metadata = {
  title: {
    default: 'Red Room',
    template: '%s | Red Room',
  },
  description: '맨체스터 유나이티드 팬을 위한 한국어 중심 매치데이 웹앱',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-app-bg text-text-primary antialiased">
        <div className="relative min-h-screen">
          <header className="sticky top-0 z-40 border-b border-border-soft/80 bg-surface-base/90 shadow-[0_10px_30px_rgba(48,36,30,0.06)] backdrop-blur-xl">
            <div className="h-1 bg-gradient-to-r from-mu-red-dark via-mu-red to-mu-red-soft" />
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mu-red">
                  Red Room
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="text-xl font-bold text-text-primary sm:text-2xl">
                    맨유 팬 매치센터
                  </h1>
                  <span className="hidden rounded-full border border-mu-red/25 bg-mu-red/10 px-2.5 py-1 text-[11px] font-bold text-mu-red-dark sm:inline-flex">
                    MVP
                  </span>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                  경기 일정, 뉴스, 스쿼드와 팬 반응을 한눈에 읽는 오늘의 맨유 상황판
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 md:items-end">
                <AuthStatus />
                <DesktopNav />
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl px-4 pb-32 pt-7 sm:px-6 lg:px-8 lg:pb-14 lg:pt-10">
            {children}
          </main>
          <MobileTabBar />
        </div>
      </body>
    </html>
  );
}
