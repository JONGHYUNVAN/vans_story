import { tokenStorage } from '@/lib/auth/token';
import { API_CONFIG } from '@/constants/apiConfig';

/**
 * 토큰 갱신. 새 액세스 토큰을 저장하고 돌려준다.
 * @throws {Error} 토큰 갱신 실패 시 에러 발생
 */
export async function refreshAccessToken(): Promise<string> {
  const res = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
    headers: { ...API_CONFIG.HEADERS.JSON },
    body: JSON.stringify({}),
  });

  if (!res.ok) throw new Error('Token refresh failed');

  const newToken = res.headers.get('authorization')?.split(' ')[1];
  tokenStorage.setToken(newToken ?? '');
  return newToken ?? '';
}

/**
 * 로그아웃
 * 토큰 자동 갱신이 없는 fetch로 보낸다. ApiFetch의 인증 요청(authFetch)을 쓰면 서버가 401을 돌려줄 때
 * refresh → logout → authFetch → … 무한 재귀가 생긴다. 서버 결과와 무관하게 로컬 토큰은 항상 지운다.
 * @throws {Error} 서버 로그아웃이 실패하면 (토큰을 지운 뒤) 던진다
 */
export async function endSession(): Promise<void> {
  const token = tokenStorage.getToken();
  try {
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        ...API_CONFIG.HEADERS.JSON,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({}),
    });
    if (!res.ok) throw new Error(`Logout failed: ${res.status}`);
  } finally {
    tokenStorage.removeToken();
  }
}
