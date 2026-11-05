import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  POST_THEMES,
  POST_THEME_KEYS,
  POST_THEME_GROUPS,
  getPostTheme,
  isPostThemeKey,
} from '../postThemes';
import { CATEGORY_GROUPS, MAIN_CATEGORIES } from '../mainCategories';

const PUBLIC_DIR = join(process.cwd(), 'public');

describe('POST_THEMES', () => {
  it('키 집합이 CATEGORY_GROUPS(에디터 메인 카테고리)의 값 집합과 같다', () => {
    const formValues = Object.values(CATEGORY_GROUPS)
      .flatMap((g) => g.categories.map((c) => c.value))
      .sort();
    expect([...POST_THEME_KEYS].sort()).toEqual(formValues);
    expect(MAIN_CATEGORIES.map((c) => c.value).sort()).toEqual(formValues);
  });

  it('홈 사이드바 그룹은 모든 테마를 정확히 한 번씩 포함한다', () => {
    const grouped = Object.values(POST_THEME_GROUPS).flat().sort();
    expect(grouped).toEqual([...POST_THEME_KEYS].sort());
  });

  it.each(POST_THEME_KEYS)('%s: path·이미지·영상 파일이 맞는다', (key) => {
    const theme = POST_THEMES[key];
    expect(theme.key).toBe(key);
    expect(theme.path).toBe(`/post/view/${key}`);
    expect(existsSync(join(PUBLIC_DIR, theme.fallbackImage))).toBe(true);
    if (theme.layout.video) {
      expect(existsSync(join(PUBLIC_DIR, theme.layout.video.src))).toBe(true);
    }
  });

  it.each(POST_THEME_KEYS)('%s: 표 머리글 배경은 테마가 정한다', (key) => {
    expect(POST_THEMES[key].detail.proseClass).toMatch(/\[&_th\]:!bg-/);
  });

  // 둘 다 !important라 생성된 CSS 순서로 승패가 갈린다. 그래서 테마 배경이 묻혀 흰 글자에 밝은 배경이 됐다.
  it('Viewer는 표 머리글 색을 정하지 않는다', () => {
    const viewer = readFileSync(
      join(process.cwd(), 'src/components/features/post/viewer/Viewer.tsx'),
      'utf8',
    );
    expect(viewer).not.toMatch(/\[&_th\]:!?(bg|text)-/);
  });

  it('getPostTheme/isPostThemeKey: 모르는 값은 거부', () => {
    expect(isPostThemeKey('nextjs')).toBe(true);
    expect(isPostThemeKey('jest')).toBe(false);
    expect(getPostTheme('../etc')).toBeNull();
    expect(getPostTheme('spring')?.name).toBe('Spring');
  });
});
