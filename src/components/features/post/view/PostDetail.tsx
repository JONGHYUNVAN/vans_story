import { POST_THEMES, type PostThemeKey } from '@/constants/postThemes';
import { getPostProvenance } from '@/lib/agents/postProvenance';
import { getPostGlossary } from '@/lib/glossary/postGlossary';
import type { Post } from '@/types/post';
import { Viewer } from '@/components/features/post/viewer/Viewer';
import PostGlossary from './PostGlossary';
import PostProvenance from './PostProvenance';

interface PostDetailProps {
  themeKey: PostThemeKey;
  post: Post;
  /** 라우트의 글 id. 백엔드 응답은 `_id` 라 post.id 를 믿을 수 없다 */
  postId: string;
}

/**
 * 포스트 상세 본문: 메타(작성자·주제·조회수·좋아요) + 본문 + 태그 + 용어·제작 기록. 밝은 테마는 메타와 태그를 숨긴다.
 * 용어·제작 기록은 에이전트가 쓴 글에만 있고(사람 글은 null), 못 읽어도 본문은 그대로 그린다.
 */
export default async function PostDetail({ themeKey, post, postId }: PostDetailProps) {
  const { detail } = POST_THEMES[themeKey];
  const [glossary, provenance] = await Promise.all([
    getPostGlossary(postId),
    getPostProvenance(postId),
  ]);

  return (
    <div className={`space-y-6 ${detail.textClass}`}>
      {detail.showMeta && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <span>작성자: {post.author}</span>
            <span>주제: {post.topic}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>조회수: {post.viewCount}</span>
            <span>좋아요: {post.likeCount}</span>
          </div>
        </div>
      )}

      <div className={detail.proseClass}>
        <Viewer content={post.content} glossary={glossary} />
      </div>

      {detail.showMeta && post.tags?.length > 0 && (
        <div className="flex items-center gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className={`rounded-full px-2 py-1 text-xs ${detail.tagClass}`}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <PostGlossary data={glossary} />
      <PostProvenance data={provenance} />
    </div>
  );
}
