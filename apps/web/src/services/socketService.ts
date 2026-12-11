import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../store/gameStore';
import { WordCategory } from '../types/game.types';

// For LAN play, we connect to the host's IP
// In Vite dev, `window.location.hostname` gets the local area IP if accessed from LAN
// The server runs on port 3001
// A production build is served by the game server itself, so it uses its own origin
const SOCKET_URL = import.meta.env.DEV
    ? `http://${window.location.hostname}:3001`
    : window.location.origin;

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (this.socket) return;

        this.socket = io(SOCKET_URL, {
            transports: ['websocket'],
        });

        this.socket.on('connect', () => {
            console.log('Connected to socket server:', this.socket?.id);
            useGameStore.getState().setSocketId(this.socket?.id || null);
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from socket server');
            useGameStore.getState().setSocketId(null);
        });

        this.socket.on('room_update', (room) => {
            useGameStore.getState().setRoom(room);
        });

        // Listen to stroke events globally, so canvas can pick them up
        // Usually it's better to let individual components subscribe, but for simplicity
        // we can dispatch an event or let Zustand hold latest stroke
        this.socket.on('draw_stroke', (payload) => {
            useGameStore.getState().addRemoteStroke(payload, payload.team);
        });

        this.socket.on('chat_message', (msg) => {
            useGameStore.getState().addMessage(msg);
        });

        this.socket.on('clear_canvas', (payload) => {
            useGameStore.getState().triggerClear(payload?.team);
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinRoom(roomId: string, playerName: string) {
        this.socket?.emit('join_room', { roomId, playerName });
    }

    clearCanvasRequest(roomId: string, team?: string) {
        this.socket?.emit('clear_canvas_request', { roomId, team });
    }

    emitStroke(roomId: string, command: any, team?: string) {
        this.socket?.emit('draw_stroke', { roomId, command, team });
    }

    startGame(roomId: string, mode: string, category: WordCategory) {
        this.socket?.emit('start_game', { roomId, mode, category });
    }

    sendChatMessage(roomId: string, text: string) {
        this.socket?.emit('chat_message', { roomId, text });
    }
}

export const socketService = new SocketService();
