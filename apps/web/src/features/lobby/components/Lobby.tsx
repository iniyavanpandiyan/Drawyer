import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGameStore } from '../../../store/gameStore';
import { socketService } from '../../../services/socketService';
import { WordCategory } from '../../../types/game.types';

export const Lobby: React.FC = () => {
    const { roomId } = useParams<{ roomId?: string }>();
    const navigate = useNavigate();

    const [name, setName] = useState(() => localStorage.getItem('drawyer_player_name') || '');
    const [targetRoom, setTargetRoom] = useState(roomId || '');
    const lastRoom = localStorage.getItem('drawyer_last_room');

    const [selectedMode, setSelectedMode] = useState('DRAWASAURUS');
    const [selectedCategory, setSelectedCategory] = useState<WordCategory>('CLASSIC');

    const room = useGameStore(state => state.room);

    // If already in a room and playing, navigate to game
    useEffect(() => {
        if (room && room.state !== 'WAITING') {
            navigate(`/game/${room.id}`);
        }
    }, [room, navigate]);

    const handleJoin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !targetRoom.trim()) return;

        // Connect socket if not connected
        socketService.connect();

        localStorage.setItem('drawyer_player_name', name);
        localStorage.setItem('drawyer_last_room', targetRoom);

        useGameStore.getState().setPlayerName(name);
        socketService.joinRoom(targetRoom, name);
    };

    const handleRejoin = () => {
        if (!name.trim() || !lastRoom) return;

        socketService.connect();

        localStorage.setItem('drawyer_player_name', name);
        localStorage.setItem('drawyer_last_room', lastRoom);

        useGameStore.getState().setPlayerName(name);
        socketService.joinRoom(lastRoom, name);
    };

    const handleCreateRoom = () => {
        const randomRoomId = Math.random().toString(36).substring(2, 6).toUpperCase();
        setTargetRoom(randomRoomId);
    };

    if (room && room.state === 'WAITING') {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '24px' }}>
                <div style={{
                    padding: '32px',
                    maxWidth: '440px',
                    width: '100%',
                    background: 'rgba(10, 10, 10, 0.8)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '24px',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                    textAlign: 'center',
                    color: 'var(--text-main)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px'
                }}>
                    <div>
                        <h2 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--primary)', letterSpacing: '-0.5px' }}>Room {room.id}</h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>Waiting for players to join...</p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(0,0,0,0.1)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', textAlign: 'left', fontWeight: 'bold', marginBottom: '4px' }}>Players ({room.players.length})</div>
                        {room.players.map(p => (
                            <div key={p.id} style={{
                                padding: '10px 16px',
                                background: 'rgba(255,255,255,0.05)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                fontSize: '15px',
                                fontWeight: '500'
                            }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80' }} />
                                {p.name}
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'left' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Game Mode</label>
                            <select
                                value={selectedMode}
                                onChange={e => setSelectedMode(e.target.value)}
                                style={{
                                    padding: '12px 16px',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'white',
                                    outline: 'none',
                                    fontSize: '14px',
                                    transition: 'all 0.2s',
                                    appearance: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="DRAWASAURUS" style={{ background: 'var(--surface)' }}>Drawasaurus (Pictionary)</option>
                                <option value="DRAW_BATTLE" style={{ background: 'var(--surface)' }}>Draw Battle (Team Race)</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Word Pack</label>
                            <select
                                value={selectedCategory}
                                onChange={e => setSelectedCategory(e.target.value as WordCategory)}
                                style={{
                                    padding: '12px 16px',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'white',
                                    outline: 'none',
                                    fontSize: '14px',
                                    transition: 'all 0.2s',
                                    appearance: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="CLASSIC" style={{ background: 'var(--surface)' }}>Everyday Objects (Classic)</option>
                                <option value="POP_CULTURE" style={{ background: 'var(--surface)' }}>Pop Culture & Media</option>
                                <option value="ANIMALS" style={{ background: 'var(--surface)' }}>Animals & Nature</option>
                                <option value="TAMIL_SPECIALS" style={{ background: 'var(--surface)' }}>Tamil Nadu Specials</option>
                            </select>
                        </div>

                        <button
                            className="primary"
                            style={{
                                width: '100%',
                                padding: '14px',
                                borderRadius: '16px',
                                fontSize: '16px',
                                fontWeight: '700',
                                marginTop: '8px',
                                letterSpacing: '0.5px'
                            }}
                            onClick={() => {
                                if (room) {
                                    socketService.startGame(room.id, selectedMode, selectedCategory);
                                }
                            }}
                        >
                            Start Game
                        </button>
                    </div>
                </div>
            </div >
        );
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '24px' }}>
            <form onSubmit={handleJoin} style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                padding: '40px 32px',
                background: 'rgba(10, 10, 10, 0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '24px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                width: '100%',
                maxWidth: '400px'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: '900', color: 'white', letterSpacing: '-1px', margin: '0' }}>
                        Drawyer<span style={{ color: 'var(--primary)' }}>.</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>Ready to sketch?</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginLeft: '4px' }}>Nickname</label>
                    <input
                        placeholder="Enter your name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        style={{
                            padding: '14px 16px',
                            borderRadius: '16px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'white',
                            outline: 'none',
                            fontSize: '15px',
                            transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                </div>

                {lastRoom && (
                    <button
                        type="button"
                        onClick={handleRejoin}
                        style={{
                            padding: '12px',
                            fontSize: '14px',
                            background: 'rgba(255, 255, 255, 0.1)',
                            color: 'var(--text-main)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '16px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        Rejoin Room: {lastRoom}
                    </button>
                )}

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', margin: '4px 0' }}>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold', letterSpacing: '1px' }}>OR</span>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                        placeholder="Room Code"
                        value={targetRoom}
                        onChange={e => setTargetRoom(e.target.value.toUpperCase())}
                        style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '14px 16px',
                            borderRadius: '16px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'white',
                            outline: 'none',
                            fontSize: '15px',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                    <button type="button" onClick={handleCreateRoom} style={{ padding: '0 16px', borderRadius: '16px', background: 'rgba(255,255,255,0.1)', color: 'white', fontWeight: '600', flexShrink: 0 }}>New</button>
                </div>

                <button type="submit" className="primary" style={{ padding: '16px', borderRadius: '16px', fontSize: '16px', fontWeight: '700', marginTop: '12px' }}>
                    Play Now
                </button>
            </form>
        </div>
    );
};
