/**
 * 글 id 형식 검사. BFF(/api/glossary/posts, /api/agents/posts)가 Post BE 게시글 id(Mongo ObjectId 문자열)를
 * 백엔드 경로에 넣기 전에 거른다. 형식이 틀린 값은 백엔드까지 가지 않고 400 으로 끝내 불필요한 요청과 로그를 막는다.
 */

/** MongoDB ObjectId 문자열(16진수 24자리)인지. 글 id 를 백엔드로 보내기 전에 거른다. */
export function isObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}
