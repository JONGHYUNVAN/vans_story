/** MongoDB ObjectId 문자열(16진수 24자리)인지. 글 id 를 백엔드로 보내기 전에 거른다. */
export function isObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}
