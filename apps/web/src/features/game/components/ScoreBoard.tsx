import React, { useState } from 'react';
import { useGameStore } from '../../../store/gameStore';

export const ScoreBoard: React.FC<{ isMobileOverlay?: boolean }> = ({ isMobileOverlay = false }) => {
    const room = useGameStore(state => state.room);
    const [isCollapsed, setIsCollapsed] = useState(isMobileOverlay); // Auto collapse on mobile


    if (!room) return null;

    // Sort players by score descending
    const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);

    return (
        <div className={`scoreboard-area ${isMobileOverlay ? 'mobile-overlay' : ''}`} style={{
            display: 'flex',
            flexDirection: 'column',
            width: isMobileOverlay ? '240px' : '100%',
            background: isMobileOverlay ? 'rgba(10, 10, 10, 0.95)' : 'var(--surface)',
            backdropFilter: isMobileOverlay ? 'blur(10px)' : 'none',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
            position: 'relative',
            zIndex: isMobileOverlay ? 100 : 'auto',
            boxShadow: isMobileOverlay ? '0 10px 25px -5px rgb(0 0 0 / 0.8)' : 'none',
            maxWidth: 'calc(100vw - 32px)'
        }}>

            {/* Header - ONLY show for Desktop normal flow */}
            {!isMobileOverlay && (
                <div
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    style={{
                        padding: '12px',
                        borderBottom: isCollapsed ? 'none' : '1px solid var(--border)',
                        fontWeight: 'bold',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        userSelect: 'none',
                        background: 'var(--surface)'
                    }}
                >
                    <span>Leaderboard</span>
                    <span style={{ fontSize: '10px', opacity: 0.5 }}>{isCollapsed ? '▼ SHOW' : '▲ HIDE'}</span>
                </div>
            )}

            {/* Content Body - ALWAYS SHOW for overlay, respect collapse for Desktop */}
            {(!isCollapsed || isMobileOverlay) && (
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    maxHeight: isMobileOverlay ? '50vh' : 'auto',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                }}>
                    {room.mode === 'DRAW_BATTLE' && (
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                            <div style={{ flex: 1, background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontWeight: 'bold' }}>
                                RED: {room.redPoints || 0}
                            </div>
                            <div style={{ flex: 1, background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', padding: '8px', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontWeight: 'bold' }}>
                                BLUE: {room.bluePoints || 0}
                            </div>
                        </div>
                    )}

                    {sortedPlayers.map((p, index) => {
                        const isRed = p.team === 'RED';
                        const isBlue = p.team === 'BLUE';
                        const bgColor = room.mode === 'DRAW_BATTLE'
                            ? (isRed ? 'rgba(239, 68, 68, 0.1)' : isBlue ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.05)')
                            : (index === 0 && p.score > 0 ? 'rgba(234, 179, 8, 0.2)' : 'rgba(255, 255, 255, 0.05)');

                        const textColor = room.mode === 'DRAW_BATTLE'
                            ? (isRed ? '#fca5a5' : isBlue ? '#93c5fd' : 'white')
                            : (index === 0 && p.score > 0 ? '#facc15' : 'white');

                        return (
                            <div key={p.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '8px',
                                background: bgColor,
                                borderRadius: 'var(--radius-sm)',
                                color: textColor
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                                    <span style={{ fontWeight: 'bold', opacity: 0.7, width: '20px' }}>#{index + 1}</span>
                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
                                </div>
                                <div style={{ fontWeight: 'bold' }}>
                                    {p.score}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
};
