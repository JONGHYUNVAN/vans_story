export interface GameComponentProps {
  onGameEnd: (score: number, detail?: string) => void;
  onScoreChange: (score: number) => void;
  onAction?: () => void;
  onMove?: () => void;
  onCombo?: (level: number) => void;
  onKeyClick?: () => void;
  onLongMode?: (active: boolean) => void;
}
