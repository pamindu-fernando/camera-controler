
export type TemplateType = 'heart' | 'flower' | 'saturn' | 'buddha' | 'fireworks';

export interface ParticleState {
  template: TemplateType;
  color: string;
  tension: number; // 0.0 to 1.0 (clenched to open hand)
}

export interface Point {
  x: number;
  y: number;
  z: number;
}
