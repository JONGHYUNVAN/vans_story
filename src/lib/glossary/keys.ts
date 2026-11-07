/**
 * 표제어 키인지. 백엔드 `normalize_key` 가 공백·하이픈·밑줄·가운뎃점·마침표를 지운 casefold 문자열이라
 * 한글도 올 수 있으므로 문자 집합은 제한하지 않고, 경로를 깨는 문자와 길이만 거른다.
 */
export function isHeadwordKey(key: string): boolean {
  return key.length > 0 && key.length <= 200 && !/[\s/\\?#]/.test(key);
}
