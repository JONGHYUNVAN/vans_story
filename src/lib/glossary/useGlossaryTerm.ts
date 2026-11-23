/**
 * glossaryTerm 노드 뷰가 툴팁에 보일 뜻을 얻는 훅 (08 문서 D-66 절충안).
 * 글 페이지: PostBody 가 채운 GlossaryContext 에서 뜻 키로 바로 읽는다. 요청이 없다.
 * 글 페이지 밖(컨텍스트 없음): 표제어 BFF(/api/glossary/headwords/{key})를 모듈 캐시로 한 번만 부르고 뜻 하나를 고른다.
 * 실패해도 본문은 그대로이고 툴팁에만 "불러오지 못했습니다" 가 보인다. 승인된 뜻만 오는 것은 백엔드 응답이 보장한다.
 */
'use client';

import { useContext, useEffect, useState } from 'react';
import type { GlossaryHeadword, PostGlossaryItem } from '@/types/glossary';
import { GlossaryContext } from './glossaryContext';
import { glossaryItemFromHeadword } from './headword';

/** loading 은 컨텍스트 밖에서 첫 응답 전, error 는 요청 실패이거나 표제어에 그 뜻이 없는 경우 */
export type GlossaryTermStatus = 'loading' | 'ready' | 'error';

/** 훅의 결과. item 이 null 이면 status 가 로딩 중인지 실패인지 말해 준다 */
export interface GlossaryTermState {
  status: GlossaryTermStatus;
  item: PostGlossaryItem | null;
}

interface FetchedTerm {
  key: string;
  item: PostGlossaryItem | null;
}

/**
 * 표제어 키별 BFF 응답. 같은 표제어 노드가 여럿이어도 요청은 한 번이다.
 * 모듈 수준이라 페이지 이동 뒤에도 남는다: 승인은 CLI 로 드물게 바뀌고 BFF 도 5분 캐시라 신선도는 그쪽과 같다.
 */
const headwordCache = new Map<string, Promise<GlossaryHeadword>>();

function loadHeadword(headwordKey: string): Promise<GlossaryHeadword> {
  const cached = headwordCache.get(headwordKey);
  if (cached) return cached;

  const pending = fetch(`/api/glossary/headwords/${encodeURIComponent(headwordKey)}`)
    .then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as { data: GlossaryHeadword };
      return body.data;
    })
    .catch((error: unknown) => {
      // 실패를 캐시에 남기면 다음 노드가 다시 시도할 수 없으므로 지운다
      headwordCache.delete(headwordKey);
      throw error;
    });
  headwordCache.set(headwordKey, pending);
  return pending;
}

/**
 * glossaryTerm 노드의 툴팁 내용. 글 페이지에서는 PostBody 가 채운 GlossaryContext 에서 바로 읽으므로
 * 호버 때는 물론 마운트 때도 요청이 없다. 컨텍스트가 없을 때(글 페이지 밖)만 표제어 BFF 를 한 번 부른다.
 */
export function useGlossaryTerm(senseKey: string, headwordKey: string): GlossaryTermState {
  const glossary = useContext(GlossaryContext);
  const fromContext = glossary?.get(senseKey) ?? null;
  const shouldFetch = fromContext === null;
  const cacheKey = `${headwordKey}\u0000${senseKey}`; // 널 문자는 키에 올 수 없어(keys.ts) 구분자로 안전하다
  const [fetched, setFetched] = useState<FetchedTerm | null>(null);

  useEffect(() => {
    if (!shouldFetch) return;
    let isCancelled = false;

    loadHeadword(headwordKey)
      .then((headword) => {
        if (isCancelled) return;
        setFetched({ key: cacheKey, item: glossaryItemFromHeadword(headword, senseKey) });
      })
      .catch(() => {
        if (!isCancelled) setFetched({ key: cacheKey, item: null });
      });

    return () => {
      isCancelled = true;
    };
  }, [shouldFetch, headwordKey, senseKey, cacheKey]);

  if (fromContext) return { status: 'ready', item: fromContext };

  // 키가 바뀌면 effect 안에서 초기화하지 않고 이전 결과를 렌더 중에 버린다
  const current = fetched?.key === cacheKey ? fetched : null;
  if (!current) return { status: 'loading', item: null };
  return current.item ? { status: 'ready', item: current.item } : { status: 'error', item: null };
}
