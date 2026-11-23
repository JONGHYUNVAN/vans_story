'use client';

import type { ReactNode } from 'react';
import { POST_LAYOUT_ICON_OVERRIDES, POST_THEMES, type PostThemeKey } from '@/constants/postThemes';

interface PostLayoutProps {
  /** 테마 객체에는 아이콘 함수가 있어 서버→클라이언트로 넘길 수 없으므로 키로 받아 조회한다 */
  themeKey: PostThemeKey;
  children: ReactNode;
  title?: string;
  /** 에디터 미리보기: 전체 높이 대신 내용 높이 */
  isPreview?: boolean;
}

/**
 * 카테고리 포스트 페이지의 공통 틀. 배경색과 헤더는 테마에서 온다.
 */
export default function PostLayout({
  themeKey,
  children,
  title,
  isPreview = false,
}: PostLayoutProps) {
  const theme = POST_THEMES[themeKey];
  const { layout } = theme;
  const Icon = POST_LAYOUT_ICON_OVERRIDES[theme.key] ?? theme.icon;
  const heightClass = isPreview ? 'h-auto min-h-[300px]' : 'min-h-screen';

  return (
    <div
      className={`relative overflow-hidden ${isPreview ? 'h-auto' : 'min-h-screen'} ${layout.baseClass}`}
    >
      <div className="relative z-2">
        <div
          className={`relative mx-auto max-w-5xl border-x px-6 py-12 ${heightClass} ${layout.borderClass}`}
        >
          {/* 콘텐츠 열 어둡게 처리 */}
          {layout.overlayOnly && (
            <div className="absolute inset-0 z-[-1]">
              <div className={`absolute inset-0 ${layout.overlayOnly}`} />
            </div>
          )}

          {title && (
            <div className={`relative mb-8 border-b pb-8 ${layout.headerBorderClass}`}>
              <div className="flex items-center gap-3">
                <Icon className={layout.iconClass} />
                <h1 className={`text-2xl font-semibold ${layout.titleClass}`}>{title}</h1>
              </div>
            </div>
          )}

          <div className={`relative z-10 ${layout.contentClass}`}>{children}</div>
        </div>
      </div>
    </div>
  );
}
