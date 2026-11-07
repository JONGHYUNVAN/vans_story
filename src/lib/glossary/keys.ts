/**
 * BFF 가 표제어 키 경로 인자를 백엔드로 넘기기 전에 거르는 검사. 키 규칙의 원본은 FastAPI services/glossary_matching.py 다.
 * 규칙을 여기서 되풀이하지 않는 이유: 백엔드가 바뀌면 둘이 어긋나므로, 경로를 깨는 문자와 길이만 본다.
 * useGlossaryTerm 의 캐시 키가 널 문자를 구분자로 쓰는 것도 이 검사가 공백류를 막는다는 데 기댄다.
 */

/**
 * 표제어 키인지. 백엔드 `normalize_key` 가 공백·하이픈·밑줄·가운뎃점·마침표를 지운 casefold 문자열이라
 * 한글도 올 수 있으므로 문자 집합은 제한하지 않고, 경로를 깨는 문자와 길이만 거른다.
 */
export function isHeadwordKey(key: string): boolean {
  return key.length > 0 && key.length <= 200 && !/[\s/\\?#]/.test(key);
}
