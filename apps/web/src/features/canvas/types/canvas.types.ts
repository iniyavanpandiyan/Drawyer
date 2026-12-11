export type Point = { x: number; y: number };

export type BrushSettings = {
    color: string;
    size: number;
    tool: 'brush' | 'eraser' | 'fill';
};

export type StrokeAction =
    | { type: 'DRAW_START'; point: Point; settings: BrushSettings }
    | { type: 'DRAW_MOVE'; point: Point; settings: BrushSettings }
    | { type: 'DRAW_END' }
    | { type: 'FILL'; point: Point; settings: BrushSettings }
    | { type: 'CLEAR' };

export const BRUSH_SIZES = [2, 5, 12, 24];
export const COLORS = [
    '#000000', '#ffffff', '#ef4444', '#f97316', '#f59e0b',
    '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef'
];
