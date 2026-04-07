export interface Track {
  id: string;
  title: string;
  prompt: string;
  audioUrl?: string;
  isGenerating?: boolean;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Point {
  x: number;
  y: number;
}
