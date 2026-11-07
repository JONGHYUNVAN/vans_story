// post.json ko/en 의 키 집합 일치와 용어·제작 기록 블록 문구의 존재
import { describe, it, expect } from 'vitest';
import enPost from '@/messages/en/post.json';
import koPost from '@/messages/ko/post.json';

/** 중첩 객체의 잎 키를 `a.b.c` 로 편다 */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('post.json (ko/en)', () => {
  it('두 언어의 키 집합이 같다', () => {
    expect(keyPaths(koPost).sort()).toEqual(keyPaths(enPost).sort());
  });

  it('용어·제작 기록 키가 있다', () => {
    expect(koPost.post.glossary.summary).toContain('{count}');
    expect(koPost.post.provenance.summary).toBe('제작 기록');
  });
});
