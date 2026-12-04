'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import { useEffect } from 'react';
import { PostExtensions } from '@/components/features/post/PostExtensions';
import { EditorMenuBar } from './EditorMenuBar';
import { EditorBubbleMenu } from './EditorBubbleMenu';
import { EditorProvider } from './EditorContext';

interface PostContext {
  title?: string;
  mainCategory?: string;
  subCategory?: string;
  topic?: string;
  tags?: string[];
}

interface EditorProps {
  /** 초기 에디터 컨텐츠 */
  initialContent?: any; // string | object 모두 허용
  /** 에디터 내용이 변경될 때 호출되는 콜백 */
  onChange?: (json: object) => void;
  /** 에디터 읽기 전용 모드 */
  readonly?: boolean;
  localImages: Map<string, File>;
  setLocalImages: React.Dispatch<React.SetStateAction<Map<string, File>>>;
  editorRef?: React.MutableRefObject<any>;
  /** 포스트 컨텍스트 정보 (AI 생성용) */
  postContext?: PostContext;
}

/**
 * Tiptap 기반의 리치 텍스트 에디터
 * @component
 */
export function Editor({
  initialContent = '',
  onChange,
  readonly = false,
  localImages,
  setLocalImages,
  editorRef,
  postContext,
}: EditorProps) {
  const editor = useEditor({
    extensions: PostExtensions,
    content: initialContent,
    immediatelyRender: false,
    editable: !readonly,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON());
    },
  });

  // editorRef에 editor 인스턴스 할당
  useEffect(() => {
    if (editorRef) {
      editorRef.current = editor;
    }
  }, [editor, editorRef]);

  // content가 변경될 때 에디터 내용 업데이트
  useEffect(() => {
    if (editor && JSON.stringify(initialContent) !== JSON.stringify(editor.getJSON())) {
      editor.commands.setContent(initialContent);
    }
  }, [editor, initialContent]);

  if (!editor) return null;

  return (
    <EditorProvider value={editor}>
      <div className="flex h-full flex-col">
        <EditorMenuBar
          localImages={localImages}
          setLocalImages={setLocalImages}
          postContext={postContext}
        />
        <div className="relative min-h-0 flex-1">
          <EditorContent
            editor={editor}
            className="prose h-full max-w-none overflow-auto rounded-lg border border-gray-300 bg-white p-4 prose-gray focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 focus-within:outline-hidden"
          />
        </div>
        <EditorBubbleMenu />
      </div>
    </EditorProvider>
  );
}
