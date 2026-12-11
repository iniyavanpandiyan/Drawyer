import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import levenshtein from 'fast-levenshtein';
import path from 'path';
import fs from 'fs';
import { getRandomWord, WordCategory } from './data/words';

const app = express();
app.use(cors());

// In production the built web client is served by this same process,
// so the site and its socket share one origin.
const WEB_DIST = process.env.WEB_DIST || path.resolve(__dirname, '../../web/dist');
if (fs.existsSync(path.join(WEB_DIST, 'index.html'))) {
    app.use(express.static(WEB_DIST));
    app.get('*', (_req, res) => res.sendFile(path.join(WEB_DIST, 'index.html')));
}

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

type Team = 'RED' | 'BLUE';
type Player = { id: string; name: string; score: number; team?: Team };

type RoomData = {
    id: string;
    mode: string;
    wordCategory: WordCategory;
    state: string; // 'WAITING' | 'DRAWING' | 'ROUND_END'
    players: Player[];

    // Drawasaurus Mode
    currentDrawerId?: string;
    currentWord?: string;

    // Draw Battle Mode
    currentDrawerIdRed?: string;
    currentDrawerIdBlue?: string;
    currentWordRed?: string;
    currentWordBlue?: string;
    guessedTeam?: Team;
    redPoints?: number;
    bluePoints?: number;

    // Shared
    roundStartTime?: number;
    roundEndTime?: number;
    guessedPlayers: string[];
    headstartPlayerId?: string;
};

const rooms: Record<string, RoomData> = {};
const roomTimers: Record<string, NodeJS.Timeout> = {};

function startRound(roomId: string) {
    const room = rooms[roomId];
    if (!room || room.players.length === 0) return;

    room.state = 'DRAWING';
    room.roundStartTime = Date.now();
    room.roundEndTime = Date.now() + 60000; // 60 seconds
    room.guessedPlayers = [];

    if (room.mode === 'DRAW_BATTLE') {
        // Assign teams evenly
        const unassigned = room.players.filter(p => !p.team);
        unassigned.forEach(p => {
            const redCount = room.players.filter(x => x.team === 'RED').length;
            const blueCount = room.players.filter(x => x.team === 'BLUE').length;
            p.team = redCount <= blueCount ? 'RED' : 'BLUE';
        });

        // Initialize points if needed
        room.redPoints = room.redPoints || 0;
        room.bluePoints = room.bluePoints || 0;
        room.guessedTeam = undefined;

        // Pick drawers for each team
        const redPlayers = room.players.filter(p => p.team === 'RED');
        const bluePlayers = room.players.filter(p => p.team === 'BLUE');

        if (redPlayers.length > 0) {
            if (!room.currentDrawerIdRed) room.currentDrawerIdRed = redPlayers[0].id;
            else {
                const idx = redPlayers.findIndex(p => p.id === room.currentDrawerIdRed);
                room.currentDrawerIdRed = redPlayers[(idx + 1) % redPlayers.length].id;
            }
        }
        if (bluePlayers.length > 0) {
            if (!room.currentDrawerIdBlue) room.currentDrawerIdBlue = bluePlayers[0].id;
            else {
                const idx = bluePlayers.findIndex(p => p.id === room.currentDrawerIdBlue);
                room.currentDrawerIdBlue = bluePlayers[(idx + 1) % bluePlayers.length].id;
            }
        }

        room.currentWordRed = getRandomWord(room.wordCategory);
        room.currentWordBlue = getRandomWord(room.wordCategory);

    } else {
        // Drawasaurus Classic Mode
        room.currentWord = getRandomWord(room.wordCategory);

        if (!room.currentDrawerId) {
            room.currentDrawerId = room.players[0].id;
        } else {
            const currentIndex = room.players.findIndex(p => p.id === room.currentDrawerId);
            const nextIndex = (currentIndex + 1) % room.players.length;
            room.currentDrawerId = room.players[nextIndex].id;
        }

        // Determine Headstart
        if (room.players.length > 1) {
            const minScore = Math.min(...room.players.map(p => p.score));
            const lowestScorers = room.players.filter(p => p.score === minScore);
            const maxScore = Math.max(...room.players.map(p => p.score));
            if (minScore < maxScore) {
                room.headstartPlayerId = lowestScorers[0].id;
            } else {
                room.headstartPlayerId = undefined; // Tie game
            }
        }
    }

    // Tell clients to clear canvas
    io.to(roomId).emit('clear_canvas');
    io.to(roomId).emit('room_update', room);

    // Set round timer
    if (roomTimers[roomId]) clearTimeout(roomTimers[roomId]);
    roomTimers[roomId] = setTimeout(() => {
        endRound(roomId);
    }, 60000);
}

function endRound(roomId: string) {
    const room = rooms[roomId];
    if (!room) return;

    room.state = 'ROUND_END';
    io.to(roomId).emit('room_update', room);

    if (room.mode === 'DRAW_BATTLE') {
        io.to(roomId).emit('chat_message', {
            id: Math.random().toString(),
            text: `Round Over! Red word: ${room.currentWordRed}, Blue word: ${room.currentWordBlue}`,
            type: 'system',
            timestamp: Date.now()
        });
    } else {
        io.to(roomId).emit('chat_message', {
            id: Math.random().toString(),
            text: `Round Over! The word was ${room.currentWord}.`,
            type: 'system',
            timestamp: Date.now()
        });
    }

    // Start next round in 5 seconds
    if (roomTimers[roomId]) clearTimeout(roomTimers[roomId]);
    roomTimers[roomId] = setTimeout(() => {
        startRound(roomId);
    }, 5000);
}

io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_room', (data: { roomId: string; playerName: string }) => {
        const { roomId, playerName } = data;
        if (!roomId || !playerName) return;

        socket.join(roomId);
        if (!rooms[roomId]) {
            rooms[roomId] = {
                id: roomId,
                mode: 'DRAWASAURUS',
                wordCategory: 'CLASSIC',
                state: 'WAITING',
                players: [],
                guessedPlayers: []
            };
        }

        if (!rooms[roomId].players.find(p => p.id === socket.id)) {
            rooms[roomId].players.push({ id: socket.id, name: playerName, score: 0 });
        }

        console.log(`Socket ${socket.id} (${playerName}) joined room ${roomId}`);
        io.to(roomId).emit('room_update', rooms[roomId]);
    });

    socket.on('start_game', (data: { roomId: string; mode: string; category: WordCategory }) => {
        const { roomId, mode, category } = data;
        if (!rooms[roomId] || rooms[roomId].players.length === 0) return;

        rooms[roomId].mode = mode;
        if (category) rooms[roomId].wordCategory = category;

        // Reset scores
        rooms[roomId].players.forEach(p => {
            p.score = 0;
            p.team = undefined; // Reset teams for fresh shuffle if moving to draw battle
        });
        rooms[roomId].currentDrawerId = undefined;
        rooms[roomId].currentDrawerIdRed = undefined;
        rooms[roomId].currentDrawerIdBlue = undefined;
        rooms[roomId].redPoints = 0;
        rooms[roomId].bluePoints = 0;

        startRound(roomId);
    });

    socket.on('chat_message', (data: { roomId: string; text: string }) => {
        const { roomId, text } = data;
        const room = rooms[roomId];
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return;

        let isCorrect = false;
        let isClose = false;

        const normalizedGuess = text.trim().toLowerCase();

        if (room.state === 'DRAWING') {
            if (room.mode === 'DRAW_BATTLE') {
                const teamWord = player.team === 'RED' ? room.currentWordRed : room.currentWordBlue;
                const drawerId = player.team === 'RED' ? room.currentDrawerIdRed : room.currentDrawerIdBlue;

                if (teamWord) {
                    const normalizedActual = teamWord.toLowerCase();
                    if (normalizedGuess === normalizedActual) {
                        isCorrect = true;
                    } else {
                        const distance = levenshtein.get(normalizedGuess, normalizedActual);
                        let threshold = 0;
                        if (normalizedActual.length > 3) threshold = 1;
                        if (normalizedActual.length >= 7) threshold = 2;

                        if (distance <= threshold) isCorrect = true;
                        else if (distance === threshold + 1) isClose = true;
                    }

                    if (isCorrect && drawerId !== socket.id) {
                        if (player.team === 'RED') room.redPoints = (room.redPoints || 0) + 1;
                        else room.bluePoints = (room.bluePoints || 0) + 1;

                        room.guessedTeam = player.team;

                        io.to(roomId).emit('chat_message', {
                            id: Math.random().toString(),
                            text: `${player.name} guessed the word for Team ${player.team}!`,
                            type: 'success',
                            timestamp: Date.now()
                        });

                        // Emit the update to end early
                        if (roomTimers[roomId]) clearTimeout(roomTimers[roomId]);
                        endRound(roomId);
                        return; // Stop processing 
                    }
                }
            } else if (room.currentWord) {
                // Classic Logic
                const normalizedActual = room.currentWord.toLowerCase();
                if (normalizedGuess === normalizedActual) {
                    isCorrect = true;
                } else {
                    const distance = levenshtein.get(normalizedGuess, normalizedActual);
                    let threshold = 0;
                    if (normalizedActual.length > 3) threshold = 1;
                    if (normalizedActual.length >= 7) threshold = 2;

                    if (distance <= threshold) isCorrect = true;
                    else if (distance === threshold + 1) isClose = true;
                }

                if (isCorrect && room.currentDrawerId !== socket.id && !room.guessedPlayers.includes(socket.id)) {
                    const timeElapsed = Date.now() - (room.roundStartTime || Date.now());
                    const timeRatio = Math.max(0, 60000 - timeElapsed) / 60000;
                    const points = Math.floor(50 + (450 * timeRatio));

                    player.score += points;
                    room.guessedPlayers.push(socket.id);

                    const drawer = room.players.find(p => p.id === room.currentDrawerId);
                    if (drawer) {
                        drawer.score += 50;
                    }

                    io.to(roomId).emit('chat_message', {
                        id: Math.random().toString(),
                        text: `${player.name} guessed the word! (+${points}pts)`,
                        type: 'success',
                        timestamp: Date.now()
                    });
                    io.to(roomId).emit('room_update', room);

                    const allGuessed = room.guessedPlayers.length === room.players.length - 1;
                    if (allGuessed && room.players.length > 1) {
                        if (roomTimers[roomId]) clearTimeout(roomTimers[roomId]);
                        endRound(roomId);
                    }
                    return; // Stop processing normal chat
                }
            }
        }

        // If not correct, broadcast chat normally
        const chatMsg = {
            id: Math.random().toString(),
            playerId: socket.id,
            playerName: player.name,
            text: text,
            type: room.mode === 'DRAW_BATTLE' && player.team ? player.team : 'normal',
            timestamp: Date.now()
        };

        // In Draw Battle, it might be better to broadcast team messages globally but styled differently
        // Or only to team. For simplicity and trash-talk, let's broadcast to all, 
        // type: 'RED' or 'BLUE' can be styled on client
        io.to(roomId).emit('chat_message', chatMsg);

        if (isClose && !isCorrect && !room.guessedPlayers.includes(socket.id)) {
            // Check if player is not drawer
            const isDrawer = room.mode === 'DRAW_BATTLE'
                ? (player.team === 'RED' ? socket.id === room.currentDrawerIdRed : socket.id === room.currentDrawerIdBlue)
                : socket.id === room.currentDrawerId;

            if (!isDrawer) {
                socket.emit('chat_message', {
                    id: Math.random().toString(),
                    playerId: socket.id,
                    text: `"${text}" is close!`,
                    type: 'close',
                    timestamp: Date.now()
                });
            }
        }
    });

    socket.on('draw_stroke', ({ roomId, command, team }) => {
        // Broadcast stroke, including the team payload for Draw Battle
        socket.to(roomId).emit('draw_stroke', { ...command, team });
    });

    socket.on('clear_canvas_request', ({ roomId, team }) => {
        const room = rooms[roomId];
        if (!room) return;

        if (room.mode === 'DRAW_BATTLE') {
            if ((team === 'RED' && room.currentDrawerIdRed === socket.id) ||
                (team === 'BLUE' && room.currentDrawerIdBlue === socket.id)) {
                io.to(roomId).emit('clear_canvas', { team });
            }
        } else if (room.currentDrawerId === socket.id) {
            io.to(roomId).emit('clear_canvas');
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        for (const [roomId, room] of Object.entries(rooms)) {
            if (room.players.some(p => p.id === socket.id)) {
                room.players = room.players.filter(p => p.id !== socket.id);
                if (room.players.length === 0) {
                    if (roomTimers[roomId]) clearTimeout(roomTimers[roomId]);
                    delete rooms[roomId];
                } else {
                    io.to(roomId).emit('room_update', room);
                }
            }
        }
    });
});

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
    console.log(`Server listening at http://${HOST}:${PORT}`);
});
