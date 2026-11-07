// @vitest-environment jsdom
// TermTooltip: 기본(호버) 모드의 기존 동작과 tapToggle 모드의 열기·닫기(탭, 바깥 클릭, Escape)·접근성 속성
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import TermTooltip from '@/components/features/stocks/detail/TermTooltip';

// react-dom/client 로 직접 그리므로 act 환경임을 React 에 알린다
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function render(ui: ReactNode) {
  act(() => root.render(ui));
}

function trigger(): HTMLSpanElement {
  const element = container.querySelector('span.cursor-help');
  if (!element) throw new Error('trigger 없음');
  return element as HTMLSpanElement;
}

function panel(): HTMLElement | null {
  return container.querySelector('.fixed');
}

function mouse(target: EventTarget, type: string) {
  act(() => {
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: null }));
  });
}

function dispatch(target: EventTarget, event: Event) {
  act(() => {
    target.dispatchEvent(event);
  });
}

describe('TermTooltip 기본 모드 (호버)', () => {
  it('처음에는 패널이 없고 마우스를 올리면 text 가 보이고 떼면 사라진다', () => {
    render(
      <TermTooltip text="설명">
        <span>용어</span>
      </TermTooltip>,
    );

    expect(panel()).toBeNull();

    mouse(trigger(), 'mouseover');
    expect(panel()?.textContent).toBe('설명');

    mouse(trigger(), 'mouseout');
    expect(panel()).toBeNull();
  });

  it('트리거는 display:contents 이고 버튼 역할이 없으며 클릭해도 열리지 않는다', () => {
    render(
      <TermTooltip text="설명">
        <span>용어</span>
      </TermTooltip>,
    );

    expect(trigger().style.display).toBe('contents');
    expect(trigger().getAttribute('role')).toBeNull();
    expect(trigger().getAttribute('tabindex')).toBeNull();

    mouse(trigger(), 'click');
    expect(panel()).toBeNull();
  });
});

describe('TermTooltip tapToggle 모드', () => {
  function renderTap() {
    render(
      <TermTooltip tapToggle width={280} content={<b>내용</b>}>
        <span>용어</span>
      </TermTooltip>,
    );
  }

  it('트리거가 inline 버튼이 되고 aria-expanded 가 열림 상태를 따른다', () => {
    renderTap();

    expect(trigger().style.display).toBe('inline');
    expect(trigger().getAttribute('role')).toBe('button');
    expect(trigger().getAttribute('tabindex')).toBe('0');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');

    mouse(trigger(), 'click');
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(trigger().getAttribute('aria-describedby')).toBe(panel()?.id);
  });

  it('클릭하면 content 가 열리고 다시 클릭하면 닫힌다', () => {
    renderTap();

    mouse(trigger(), 'click');
    expect(panel()?.querySelector('b')?.textContent).toBe('내용');

    mouse(trigger(), 'click');
    expect(panel()).toBeNull();
  });

  it('열린 뒤 마우스가 떠나도 유지되고 바깥 pointerdown 으로 닫힌다', () => {
    renderTap();

    mouse(trigger(), 'mouseover');
    mouse(trigger(), 'click');
    mouse(trigger(), 'mouseout');
    expect(panel()).not.toBeNull();

    dispatch(document.body, new Event('pointerdown', { bubbles: true }));
    expect(panel()).toBeNull();
  });

  it('Escape 로 닫힌다', () => {
    renderTap();

    mouse(trigger(), 'click');
    dispatch(document, new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(panel()).toBeNull();
  });

  it('스크롤하면 닫힌다', () => {
    renderTap();

    mouse(trigger(), 'click');
    dispatch(window, new Event('scroll'));
    expect(panel()).toBeNull();
  });

  it('호버만으로도 열리고 떠나면 닫힌다 (고정하지 않은 경우)', () => {
    renderTap();

    mouse(trigger(), 'mouseover');
    expect(panel()).not.toBeNull();

    mouse(trigger(), 'mouseout');
    expect(panel()).toBeNull();
  });
});
