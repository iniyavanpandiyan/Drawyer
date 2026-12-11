import { create } from 'zustand';
import { Room, Team } from '../types/game.types';
import { StrokeAction } from '../features/canvas/types/canvas.types';

export type ChatMessage = {
    id: string;
    playerId?: string;
    playerName?: string;
    text: string;
    type: 'normal' | 'system' | 'success' | 'close' | 'RED' | 'BLUE';
    timestamp: number;
};

interface GameState {
    socketId: string | null;
    playerName: string;
    room: Room | null;
    remoteStrokes: StrokeAction[];
    remoteStrokesRed: StrokeAction[];
    remoteStrokesBlue: StrokeAction[];
    messages: ChatMessage[];
    clearTriggerRed: number;
    clearTriggerBlue: number;
    clearTrigger: number;

    setSocketId: (id: string | null) => void;
    setPlayerName: (name: string) => void;
    setRoom: (room: Room) => void;
    addMessage: (msg: ChatMessage) => void;
    addRemoteStroke: (stroke: StrokeAction, team?: Team) => void;
    popRemoteStroke: (team?: Team) => StrokeAction | undefined;
    triggerClear: (team?: Team) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
    socketId: null,
    playerName: '',
    room: null,
    remoteStrokes: [],
    remoteStrokesRed: [],
    remoteStrokesBlue: [],
    messages: [],
    clearTrigger: 0,
    clearTriggerRed: 0,
    clearTriggerBlue: 0,

    setSocketId: (id) => set({ socketId: id }),
    setPlayerName: (name) => set({ playerName: name }),
    setRoom: (room) => set({ room }),

    addMessage: (msg) => set((state) => ({
        messages: [...state.messages, msg]
    })),

    addRemoteStroke: (stroke, team) => set((state) => {
        if (team === 'RED') return { remoteStrokesRed: [...state.remoteStrokesRed, stroke] };
        if (team === 'BLUE') return { remoteStrokesBlue: [...state.remoteStrokesBlue, stroke] };
        return { remoteStrokes: [...state.remoteStrokes, stroke] };
    }),

    popRemoteStroke: (team) => {
        if (team === 'RED') {
            const strokes = get().remoteStrokesRed;
            if (strokes.length === 0) return undefined;
            const stroke = strokes[0];
            set({ remoteStrokesRed: strokes.slice(1) });
            return stroke;
        }
        if (team === 'BLUE') {
            const strokes = get().remoteStrokesBlue;
            if (strokes.length === 0) return undefined;
            const stroke = strokes[0];
            set({ remoteStrokesBlue: strokes.slice(1) });
            return stroke;
        }

        const strokes = get().remoteStrokes;
        if (strokes.length === 0) return undefined;
        const stroke = strokes[0];
        set({ remoteStrokes: strokes.slice(1) });
        return stroke;
    },

    triggerClear: (team) => set((state) => {
        if (team === 'RED') return { clearTriggerRed: state.clearTriggerRed + 1 };
        if (team === 'BLUE') return { clearTriggerBlue: state.clearTriggerBlue + 1 };
        return { clearTrigger: state.clearTrigger + 1, clearTriggerRed: state.clearTriggerRed + 1, clearTriggerBlue: state.clearTriggerBlue + 1 };
    }),
}));
