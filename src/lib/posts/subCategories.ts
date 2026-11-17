import type { SubCategoryOption } from '@/types/post';
import { translations } from '@/lib/i18n';

// 언어별 메시지(messages/<lang>/*.json 병합본). 예전의 ko.json/en.json 사본은 이것의 부분집합이라 삭제했다.
const MESSAGES_BY_LANGUAGE: Record<string, any> = translations;

// 메인 카테고리 이름 매핑 (기존 THEME_NAME_MAPPING)
const MAIN_CATEGORY_NAME_MAPPING: { [key: string]: string } = {
  nextjs: 'Nextjs',
  nestjs: 'Nestjs',
  spring: 'Spring',
  'database-theory': 'DatabaseTheory',
  mariadb: 'MariaDB',
  mongodb: 'MongoDB',
  docker: 'Docker',
  jwt: 'JWT',
  algorithm: 'Algorithm',
};

/**
 * 메인 카테고리별 하위 카테고리 목록 조회
 * 기존 getCategoriesByTheme 함수를 대체
 */
export const getSubCategoriesByMainCategory = (
  mainCategory: string,
  language: string = 'ko',
): SubCategoryOption[] => {
  try {
    // 언어에 맞는 번역 데이터 가져오기
    const messages = MESSAGES_BY_LANGUAGE[language];
    const categoryName =
      MAIN_CATEGORY_NAME_MAPPING[mainCategory] ||
      mainCategory.charAt(0).toUpperCase() + mainCategory.slice(1);
    const categoryData = messages[categoryName];

    if (!categoryData?.categories) {
      console.warn(`❌ 메인 카테고리의 하위 카테고리 없음: ${categoryName}`);
      return [];
    }

    // 모든 카테고리의 items를 하나의 배열로 변환
    const subCategories: SubCategoryOption[] = [];
    Object.values(categoryData.categories).forEach((category: any) => {
      if (category.items) {
        Object.entries(category.items).forEach(([itemKey, item]: [string, any]) => {
          subCategories.push({
            value: itemKey,
            label: item.title,
            description: item.description,
            path: item.path,
          });
        });
      }
    });

    return subCategories;
  } catch (error) {
    console.error('❌ 하위 카테고리 정보를 가져오는데 실패했습니다:', error);
    return [];
  }
};
