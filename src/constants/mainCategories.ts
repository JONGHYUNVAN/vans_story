/**
 * 메인 카테고리 관련 상수들
 * 기존 themes.ts를 대체하며 명확한 네이밍 사용
 */

import { SiNestjs, SiSpring, SiMariadb, SiMongodb, SiNextdotjs, SiDocker } from 'react-icons/si';
import { TbBinaryTree2, TbDatabase } from 'react-icons/tb';
import { RiShieldKeyholeLine } from 'react-icons/ri';
import type { MainCategoryOption } from '@/types/post';

// 카테고리 그룹 타입
export type CategoryGroup = 'frontend' | 'backend' | 'database' | 'devops' | 'cs';

// 그룹별 메인 카테고리
export const CATEGORY_GROUPS = {
  frontend: {
    label: '프론트엔드',
    categories: [{ value: 'nextjs', label: 'Next.js', icon: SiNextdotjs, color: '#000000' }],
  },
  backend: {
    label: '백엔드',
    categories: [
      { value: 'nestjs', label: 'Nest.js', icon: SiNestjs, color: '#E0234E' },
      { value: 'spring', label: 'Spring', icon: SiSpring, color: '#6DB33F' },
      { value: 'jwt', label: 'JWT', icon: RiShieldKeyholeLine, color: '#00B4CC' },
    ],
  },
  database: {
    label: 'DB',
    categories: [
      { value: 'database-theory', label: 'Database Theory', icon: TbDatabase, color: '#2563EB' },
      { value: 'mariadb', label: 'MariaDB', icon: SiMariadb, color: '#003545' },
      { value: 'mongodb', label: 'MongoDB', icon: SiMongodb, color: '#47A248' },
    ],
  },
  devops: {
    label: 'DevOps',
    categories: [{ value: 'docker', label: 'Docker', icon: SiDocker, color: '#2496ED' }],
  },
  cs: {
    label: 'CS',
    categories: [{ value: 'algorithm', label: 'Algorithm', icon: TbBinaryTree2, color: '#4CAF50' }],
  },
} as const;

// 메인 카테고리 목록 (기존 THEMES) - 모든 카테고리를 평탄화
export const MAIN_CATEGORIES: MainCategoryOption[] = [
  ...CATEGORY_GROUPS.frontend.categories,
  ...CATEGORY_GROUPS.backend.categories,
  ...CATEGORY_GROUPS.database.categories,
  ...CATEGORY_GROUPS.devops.categories,
  ...CATEGORY_GROUPS.cs.categories,
] as MainCategoryOption[];

/**
 * 메인 카테고리 값으로 라벨 조회
 */
export const getMainCategoryLabel = (value: string): string => {
  const category = MAIN_CATEGORIES.find((cat) => cat.value === value);
  return category?.label || value;
};

/**
 * 메인 카테고리 존재 여부 확인
 */
export const isValidMainCategory = (value: string): boolean => {
  return MAIN_CATEGORIES.some((cat) => cat.value === value);
};

// 기존 코드와의 호환성을 위한 별칭들 (점진적 마이그레이션용)
export const THEMES = MAIN_CATEGORIES; // 기존 THEMES 별칭
