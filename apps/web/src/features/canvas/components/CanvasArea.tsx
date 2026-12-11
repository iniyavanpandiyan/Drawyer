import React from 'react';
import { useCanvas } from '../hooks/useCanvas';
import { BRUSH_SIZES, COLORS } from '../types/canvas.types';
import { Undo, Redo, Eraser, Pen, Trash2, PaintBucket } from 'lucide-react';
import { useGameStore } from '../../../store/gameStore';
import { Team } from '../../../types/game.types';

export const CanvasArea: React.FC<{ team?: Team, children?: React.ReactNode }> = ({ team, children }) => {
    const room = useGameStore(state => state.room);
    const socketId = useGameStore(state => state.socketId);

    const [isMobile, setIsMobile] = React.useState(window.innerWidth <= 768);
    React.useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const {
        canvasRef,
        settings,
        setSettings,
        handlers,
        undo,
        redo,
        clearCanvas,
        canUndo,
        canRedo
    } = useCanvas(team);

    const isDrawer = !room || room.state === 'WAITING' || (
        room.mode === 'DRAW_BATTLE'
            ? (team === 'RED' ? room.currentDrawerIdRed === socketId : room.currentDrawerIdBlue === socketId)
            : room.currentDrawerId === socketId
    );

    return (
        <div className="canvas-area" style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}>

            {/* Toolbar - Only visible to drawer */}
            {isDrawer && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 8px 16px -4px rgb(0 0 0 / 0.7)',
                    borderRadius: '32px',
                    zIndex: 10,
                    width: 'max-content',
                    maxWidth: '100%',
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                }}>

                    {/* Tools */}
                    <div style={{ display: 'flex', gap: '2px', background: 'rgba(255,255,255,0.05)', padding: '2px', borderRadius: '12px' }}>
                        <button
                            style={{ background: settings.tool === 'brush' ? 'rgba(255,255,255,0.15)' : 'transparent', padding: '6px', borderRadius: '10px', color: settings.tool === 'brush' ? 'white' : 'var(--text-muted)' }}
                            onClick={() => setSettings(s => ({ ...s, tool: 'brush' }))}
                            title="Brush"
                        >
                            <Pen size={18} />
                        </button>

                        <button
                            style={{ background: settings.tool === 'eraser' ? 'rgba(255,255,255,0.15)' : 'transparent', padding: '6px', borderRadius: '10px', color: settings.tool === 'eraser' ? 'white' : 'var(--text-muted)' }}
                            onClick={() => setSettings(s => ({ ...s, tool: 'eraser' }))}
                            title="Eraser"
                        >
                            <Eraser size={18} />
                        </button>

                        <button
                            style={{ background: settings.tool === 'fill' ? 'rgba(255,255,255,0.15)' : 'transparent', padding: '6px', borderRadius: '10px', color: settings.tool === 'fill' ? 'white' : 'var(--text-muted)' }}
                            onClick={() => setSettings(s => ({ ...s, tool: 'fill' }))}
                            title="Fill Bucket"
                        >
                            <PaintBucket size={18} />
                        </button>
                    </div>

                    <div style={{ minWidth: '1px', height: '20px', background: 'var(--border)' }} />

                    {/* Sizes */}
                    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                        {BRUSH_SIZES.map(size => (
                            <button
                                key={size}
                                onClick={() => setSettings(s => ({ ...s, size }))}
                                title={`Size ${size}`}
                                style={{
                                    background: settings.size === size ? 'rgba(255,255,255,0.15)' : 'transparent',
                                    borderRadius: '50%',
                                    width: '28px',
                                    height: '28px',
                                    padding: 0,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    border: 'none'
                                }}
                            >
                                <div style={{
                                    width: Math.max(Math.min(size, 24), 6) + 'px',
                                    height: Math.max(Math.min(size, 24), 6) + 'px',
                                    background: settings.size === size ? 'white' : 'var(--text-muted)',
                                    borderRadius: '50%'
                                }} />
                            </button>
                        ))}
                    </div>

                    <div style={{ minWidth: '1px', height: '20px', background: 'var(--border)' }} />

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '2px' }}>
                        <button onClick={undo} disabled={!canUndo} style={{ opacity: canUndo ? 1 : 0.5, padding: '2px', background: 'transparent', color: 'var(--text-main)' }} title="Undo">
                            <Undo size={16} />
                        </button>
                        <button onClick={redo} disabled={!canRedo} style={{ opacity: canRedo ? 1 : 0.5, padding: '2px', background: 'transparent', color: 'var(--text-main)' }} title="Redo">
                            <Redo size={16} />
                        </button>
                        <button onClick={clearCanvas} style={{ padding: '2px', background: 'transparent', color: 'var(--accent)' }} title="Clear">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content Area (Colors + Canvas) */}
            <div style={{
                display: 'flex',
                flexDirection: isMobile ? 'column-reverse' : 'row',
                flex: 1,
                width: '100%',
                gap: '8px',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 0
            }}>
                {/* Vertical Toolbar (Colors) - Only visible to drawer */}
                {isDrawer && (
                    <div style={{
                        display: 'flex',
                        flexDirection: isMobile ? 'row' : 'column',
                        alignItems: 'center',
                        gap: '4px',
                        padding: isMobile ? '4px 8px' : '8px 4px',
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        boxShadow: '0 8px 16px -4px rgb(0 0 0 / 0.7)',
                        borderRadius: '24px',
                        zIndex: 10,
                        width: isMobile ? 'max-content' : 'auto',
                        maxWidth: '100%',
                        height: isMobile ? 'auto' : 'max-content',
                        maxHeight: '100%',
                        overflowX: isMobile ? 'auto' : 'hidden',
                        overflowY: isMobile ? 'hidden' : 'auto',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                    }}>
                        {COLORS.map(color => (
                            <button
                                key={color}
                                onClick={() => setSettings(s => ({ ...s, color }))}
                                style={{
                                    minWidth: '24px',
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '50%',
                                    background: color,
                                    border: settings.color === color ? '2px solid white' : '1px solid rgba(255,255,255,0.2)',
                                    padding: 0,
                                    transform: settings.color === color ? 'scale(1.2)' : 'scale(1)',
                                    transition: 'transform 0.2s',
                                    flexShrink: 0,
                                    boxShadow: settings.color === color ? '0 0 0 2px var(--primary)' : '0 2px 4px rgba(0,0,0,0.5)'
                                }}
                                title={color}
                            />
                        ))}
                    </div>
                )}

                {/* Canvas Container Wrapper */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 0, minWidth: 0, position: 'relative' }}>
                    <div style={{
                        position: 'relative',
                        aspectRatio: '4 / 3',
                        maxHeight: '100%',
                        maxWidth: '100%',
                        background: '#ffffff',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)'
                    }}>
                        <canvas
                            ref={canvasRef}
                            {...handlers}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                width: '100%',
                                height: '100%',
                                touchAction: 'none'
                            }}
                        />
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CanvasArea;
