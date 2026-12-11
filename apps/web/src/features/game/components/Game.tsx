import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../../store/gameStore';
import CanvasArea from '../../canvas/components/CanvasArea';
import { ChatBox } from './ChatBox';
import { ScoreBoard } from './ScoreBoard';
import { useNavigate } from 'react-router-dom';
import { Users, Swords, Palette, Clock, Trophy, X } from 'lucide-react';

export const Game: React.FC = () => {
    const room = useGameStore(state => state.room);
    const socketId = useGameStore(state => state.socketId);
    const navigate = useNavigate();

    const [timeLeft, setTimeLeft] = useState(0);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    const [showMobileLeaderboard, setShowMobileLeaderboard] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const player = room?.players.find(p => p.id === socketId);
    const myTeam = player?.team;

    const isDrawer = room?.mode === 'DRAW_BATTLE'
        ? (myTeam === 'RED' ? room?.currentDrawerIdRed === socketId : room?.currentDrawerIdBlue === socketId)
        : room?.currentDrawerId === socketId;

    const isRoundActive = room && (room.state === 'ROUND_START' || room.state === 'DRAWING');

    const floatingChat = isDrawer && isRoundActive && (
        <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 32px)',
            maxWidth: '800px',
            maxHeight: '150px',
            overflow: 'hidden',
            maskImage: 'linear-gradient(to bottom, transparent, black 20%, black)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 20%, black)',
            zIndex: 20,
            pointerEvents: 'none'
        }}>
            <div style={{ pointerEvents: 'auto' }}>
                <ChatBox isDrawerMode={true} />
            </div>
        </div>
    );

    useEffect(() => {
        if (!room?.roundEndTime) {
            setTimeLeft(0);
            return;
        }

        const tick = () => {
            const remaining = Math.max(0, Math.ceil((room.roundEndTime! - Date.now()) / 1000));
            setTimeLeft(remaining);
        };

        tick(); // Call immediately
        const interval = setInterval(tick, 1000);

        return () => clearInterval(interval);
    }, [room?.roundEndTime]);

    // If suddenly disconnected or room doesn't exist, go to lobby
    if (!room) {
        return (
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)', padding: '24px' }}>
                <div style={{
                    padding: '32px',
                    textAlign: 'center',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '24px',
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)',
                    maxWidth: '400px',
                    width: '100%'
                }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', color: 'var(--text-main)' }}>Room Not Found</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>You are not currently in an active game room.</p>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            width: '100%',
                            padding: '12px 24px',
                            background: 'white',
                            color: 'black',
                            border: 'none',
                            borderRadius: '12px',
                            fontWeight: '600',
                            fontSize: '16px',
                            cursor: 'pointer',
                        }}
                    >
                        Return to Lobby
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
            {/* Header info */}
            <header className="game-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 16px',
                background: 'rgba(10, 10, 10, 0.8)',
                backdropFilter: 'blur(8px)',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                zIndex: 50,
                fontSize: '13px',
                color: 'var(--text-muted)'
            }}>
                {/* Left: Info */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', color: 'var(--text-main)', letterSpacing: '0.5px' }}>{room.id}</span>
                    <span style={{ opacity: 0.5 }}>|</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {room.mode === 'DRAW_BATTLE' ? <><Swords size={14} /> Battle</> : <><Palette size={14} /> Draw</>}
                    </span>
                    <span style={{ opacity: 0.5 }}>|</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={14} /> {room.players.length}</span>
                </div>

                {/* Center & Right Combined: Status / Word / Timer */}
                <div style={{ flex: 1, textAlign: 'center', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px' }}>
                    {isRoundActive && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {isDrawer ? (
                                <>
                                    <span>Drawing:</span>
                                    <span style={{ color: 'var(--primary)', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>
                                        {room.mode === 'DRAW_BATTLE' ? (myTeam === 'RED' ? room.currentWordRed : room.currentWordBlue) : room.currentWord}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span>Guessing:</span>
                                    {room.mode === 'DRAWASAURUS' && room.currentWord && (
                                        <span style={{ letterSpacing: '3px', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                            {room.currentWord.split('').map(char => char === ' ' ? '  ' : '_').join('')}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {!isRoundActive && (
                        <span>{room.state.replace('_', ' ')}</span>
                    )}

                    {/* Timer inline */}
                    {(room.state === 'ROUND_START' || room.state === 'DRAWING') && (
                        <div style={{
                            fontWeight: 'bold',
                            color: timeLeft <= 10 ? '#ef4444' : 'var(--text-main)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: timeLeft <= 10 ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.05)',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            border: timeLeft <= 10 ? '1px solid rgba(239,68,68,0.3)' : '1px solid transparent',
                            minWidth: '50px',
                            justifyContent: 'center'
                        }}>
                            <Clock size={14} /> {timeLeft}s
                        </div>
                    )}

                    {/* Mobile Leaderboard Toggle */}
                    {isMobile && (
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setShowMobileLeaderboard(!showMobileLeaderboard)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '6px',
                                    background: showMobileLeaderboard ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                    color: showMobileLeaderboard ? 'black' : 'var(--text-main)',
                                    borderRadius: '12px',
                                    border: '1px solid var(--border)',
                                    zIndex: 110,
                                }}
                            >
                                {showMobileLeaderboard ? <X size={18} /> : <Trophy size={18} />}
                            </button>

                            {showMobileLeaderboard && (
                                <div style={{ position: 'absolute', top: 'calc(100% + 12px)', right: 0, zIndex: 100 }}>
                                    <ScoreBoard isMobileOverlay={true} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </header>

            {/* Main Game Layout */}
            <div className="game-layout">
                {/* Left Drawer / Scoreboard - desktop native, mobile hidden/collapsible handled via CSS */}
                {!isMobile && (
                    <div className="scoreboard-col">
                        <ScoreBoard />
                    </div>
                )}

                {/* Center Canvas */}
                <div className="canvas-col" style={{ position: 'relative', display: 'flex', flexDirection: room?.mode === 'DRAW_BATTLE' ? 'row' : 'column', gap: '8px', overflow: 'hidden' }}>
                    {room?.mode === 'DRAW_BATTLE' ? (
                        <>
                            <div style={{ flex: 1, position: 'relative', border: '2px solid #ef4444', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '4px 8px', borderRadius: '4px', zIndex: 10, fontSize: '12px', fontWeight: 'bold' }}>
                                    TEAM RED {room.guessedTeam === 'RED' && '✨'}
                                </div>
                                <div style={{ height: '100%', filter: myTeam === 'BLUE' && room.state === 'DRAWING' && isRoundActive ? 'blur(15px)' : 'none', transition: 'filter 0.5s', pointerEvents: myTeam === 'RED' ? 'auto' : 'none' }}>
                                    <CanvasArea team="RED">
                                        {myTeam === 'RED' && floatingChat}
                                    </CanvasArea>
                                </div>
                            </div>
                            <div style={{ flex: 1, position: 'relative', border: '2px solid #3b82f6', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(59, 130, 246, 0.9)', color: 'white', padding: '4px 8px', borderRadius: '4px', zIndex: 10, fontSize: '12px', fontWeight: 'bold' }}>
                                    TEAM BLUE {room.guessedTeam === 'BLUE' && '✨'}
                                </div>
                                <div style={{ height: '100%', filter: myTeam === 'RED' && room.state === 'DRAWING' && isRoundActive ? 'blur(15px)' : 'none', transition: 'filter 0.5s', pointerEvents: myTeam === 'BLUE' ? 'auto' : 'none' }}>
                                    <CanvasArea team="BLUE">
                                        {myTeam === 'BLUE' && floatingChat}
                                    </CanvasArea>
                                </div>
                            </div>
                        </>
                    ) : (
                        <CanvasArea>
                            {floatingChat}
                        </CanvasArea>
                    )}
                </div>

                {/* Right Chat */}
                {!isDrawer && (
                    <div className="chat-col">
                        <ChatBox />
                    </div>
                )}
            </div>
        </div>
    );
};
