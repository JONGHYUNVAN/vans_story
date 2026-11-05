'use client';

import { useEffect, useState } from 'react';

interface FetchedResult<T> {
  url: string;
  data: T | null;
  hasError: boolean;
}

/**
 * 코드 그래프 BFF 응답 `{ success, data }` 를 읽는다.
 * 결과에 url 을 같이 두어, url 이 바뀌면 effect 안에서 초기화하지 않고 이전 결과를 렌더 중에 버린다.
 */
export function useCodeGraphData<T>(url: string) {
  const [fetched, setFetched] = useState<FetchedResult<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as { data: T };
        setFetched({ url, data: body.data, hasError: false });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('코드 그래프 조회 실패:', error);
        setFetched({ url, data: null, hasError: true });
      }
    };
    void load();

    return () => controller.abort();
  }, [url]);

  const current = fetched?.url === url ? fetched : null;
  return {
    data: current?.data ?? null,
    isLoading: current === null,
    hasError: current?.hasError ?? false,
  };
}
