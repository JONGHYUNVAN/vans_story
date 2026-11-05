import { describe, it, expect } from 'vitest';
import enCodeGraph from '@/messages/en/codeGraph.json';
import koCodeGraph from '@/messages/ko/codeGraph.json';

describe('codeGraph.json (ko/en)', () => {
  it('두 언어의 키 집합이 같다', () => {
    expect(Object.keys(koCodeGraph.CodeGraph).sort()).toEqual(
      Object.keys(enCodeGraph.CodeGraph).sort(),
    );
  });
});
