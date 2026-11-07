/**
 * 호버·포커스(기본) 또는 탭 토글(tapToggle)로 여는 말풍선 툴팁. 주식 상세의 용어 설명이 원래 주인이고,
 * 용어 사전(GlossaryTerm)이 tapToggle·content 를 더해 같이 쓴다(FastAPI 설계 08 문서 2.8절 "TermTooltip 재사용").
 * tapToggle 이 따로 있는 이유: 터치 화면에는 호버가 없고, 본문 안 inline 요소는 커서가 아니라 요소 위치에 패널을 붙여야
 * 줄바꿈에서도 어긋나지 않는다. 기본 모드의 동작은 바꾸지 않았다(주식 화면 호환).
 * 열린 패널은 pointer-events 가 없어 본문 클릭을 가로채지 않고, 고정(pinned) 중에는 바깥 pointerdown·Escape·스크롤이 닫는다.
 */
'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';

interface TermTooltipProps {
  children: ReactNode;
  /** 설명 텍스트. content 가 있으면 content 를 그린다 */
  text?: string;
  /** 텍스트 대신 그릴 패널 내용 */
  content?: ReactNode;
  /** 툴팁 패널 가로 너비, 기본 200px */
  width?: number;
  /**
   * 클릭·탭으로 열고 닫는다(터치 화면에는 호버가 없다). 열린 동안 바깥 pointerdown·Escape·스크롤이 닫는다.
   * 트리거가 inline 상자가 되어 패널을 커서가 아니라 요소 위치에 붙이고, 화면 밖으로 나가지 않게 자리를 옮긴다.
   */
  tapToggle?: boolean;
}

interface PanelPosition {
  top: number;
  left: number;
  /** 요소 위 공간이 모자라면 아래에 연다 */
  placement: 'above' | 'below';
  /** 패널을 화면 안으로 밀었을 때 화살표가 요소를 가리키도록 둔 가로 위치. null 이면 가운데 */
  arrowLeft: number | null;
}

/** 패널과 화면 가장자리 사이 최소 간격 */
const EDGE_GAP = 8;
/** 요소와 패널 사이 간격(화살표 높이 포함) */
const ANCHOR_GAP = 12;
/** 요소 위 공간이 이보다 좁으면 아래에 연다. 용어 패널 높이의 넉넉한 추정치 */
const MIN_SPACE_ABOVE = 220;

const CURSOR_POSITION: Omit<PanelPosition, 'top' | 'left'> = {
  placement: 'above',
  arrowLeft: null,
};

/**
 * 호버 시 설명을 말풍선으로 보여주는 범용 툴팁.
 * 기본은 마우스 커서 위치 기준이라 absolute/fixed 자식에도 정상 작동. tapToggle 은 요소 위치 기준이다.
 */
export default function TermTooltip({
  children,
  text,
  content,
  width = 200,
  tapToggle = false,
}: TermTooltipProps) {
  const panelId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  /** 탭으로 고정해 열었는지. 고정 중에는 호버·포커스 이탈로 닫히지 않는다 */
  const [isPinned, setIsPinned] = useState(false);
  const [pos, setPos] = useState<PanelPosition>({ top: 0, left: 0, ...CURSOR_POSITION });

  function positionAtElement(element: HTMLElement) {
    // 여러 줄에 걸친 inline 요소는 첫 줄 조각 기준. display:contents(기본 모드)는 조각이 없어 bounding rect
    const rect = element.getClientRects()[0] ?? element.getBoundingClientRect();
    const center = rect.left + rect.width / 2;

    if (!tapToggle) {
      setPos({ top: rect.top, left: center, ...CURSOR_POSITION });
      return;
    }

    const half = width / 2;
    const minLeft = half + EDGE_GAP;
    const maxLeft = Math.max(window.innerWidth - half - EDGE_GAP, minLeft);
    const left = Math.min(Math.max(center, minLeft), maxLeft);
    const isBelow = rect.top < MIN_SPACE_ABOVE;
    setPos({
      top: isBelow ? rect.bottom : rect.top,
      left,
      placement: isBelow ? 'below' : 'above',
      arrowLeft: half + (center - left),
    });
  }

  function handleMouseEnter(e: React.MouseEvent<HTMLSpanElement>) {
    if (isPinned) return;
    if (tapToggle) positionAtElement(e.currentTarget);
    else setPos({ top: e.clientY, left: e.clientX, ...CURSOR_POSITION });
    setIsOpen(true);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLSpanElement>) {
    if (tapToggle) return;
    setPos({ top: e.clientY, left: e.clientX, ...CURSOR_POSITION });
  }

  function handleMouseLeave() {
    if (!isPinned) setIsOpen(false);
  }

  function handleFocus(e: React.FocusEvent<HTMLSpanElement>) {
    // FocusEvent에는 clientY가 없으므로 요소의 위치에서 계산
    if (isPinned) return;
    positionAtElement(e.currentTarget);
    setIsOpen(true);
  }

  function handleBlur() {
    if (!isPinned) setIsOpen(false);
  }

  function toggle(element: HTMLElement) {
    if (isPinned) {
      setIsPinned(false);
      setIsOpen(false);
      return;
    }
    positionAtElement(element);
    setIsPinned(true);
    setIsOpen(true);
  }

  function handleClick(e: React.MouseEvent<HTMLSpanElement>) {
    toggle(e.currentTarget);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLSpanElement>) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    toggle(e.currentTarget);
  }

  // 스크롤하면 요소 위치가 바뀌어 패널이 어긋나므로 닫는다. 탭으로 고정한 것도 푼다
  useEffect(() => {
    if (!isOpen) return;
    const hide = () => {
      setIsOpen(false);
      setIsPinned(false);
    };
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, [isOpen]);

  useEffect(() => {
    if (!isPinned) return;
    const close = () => {
      setIsOpen(false);
      setIsPinned(false);
    };
    const handlePointerDown = (event: PointerEvent) => {
      // 트리거 자신은 onClick 이 토글하므로 여기서 닫으면 다시 열린다
      if (triggerRef.current?.contains(event.target as Node)) return;
      close();
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isPinned]);

  // 탭 모드에서만 버튼 역할을 준다. 기본 모드의 트리거는 display:contents 라 상자가 없다
  const toggleProps = tapToggle
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-expanded': isOpen,
        'aria-describedby': isOpen ? panelId : undefined,
        onClick: handleClick,
        onKeyDown: handleKeyDown,
      }
    : {};
  const panelProps = tapToggle ? { id: panelId, role: 'tooltip' } : {};

  const isBelow = pos.placement === 'below';
  const top = Number.isFinite(pos.top) ? pos.top : 0;

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="cursor-help"
        style={{ display: tapToggle ? 'inline' : 'contents' }}
        {...toggleProps}
      >
        {children}
      </span>

      {isOpen && (
        // 패널이 포인터를 받지 않아 호버 모드에서 커서가 패널로 들어가도 깜빡이지 않는다. fixed 라 부모 overflow 에 잘리지 않는다
        <div
          {...panelProps}
          className="pointer-events-none fixed z-9999"
          style={{
            top: isBelow ? top + ANCHOR_GAP : top - ANCHOR_GAP,
            left: Number.isFinite(pos.left) ? pos.left : 0,
            transform: isBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
            width,
          }}
        >
          <div className="rounded-lg border border-zinc-700 bg-zinc-900/95 px-3 py-2 font-sans text-[11px] leading-relaxed font-normal tracking-normal whitespace-pre-line text-white normal-case shadow-xl">
            {content ?? text}
            {/* 요소를 가리키는 삼각형. 아래에 열면 위쪽에 붙는다 */}
            <div
              className={`absolute h-0 w-0 -translate-x-1/2 border-r-4 border-l-4 border-r-transparent border-l-transparent ${
                isBelow
                  ? 'top-[-5px] border-b-4 border-b-zinc-700'
                  : 'bottom-[-5px] border-t-4 border-t-zinc-700'
              } ${pos.arrowLeft === null ? 'left-1/2' : ''}`}
              style={pos.arrowLeft === null ? undefined : { left: pos.arrowLeft }}
            />
          </div>
        </div>
      )}
    </>
  );
}
