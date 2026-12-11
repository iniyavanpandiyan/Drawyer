import React, { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../../../store/gameStore';
import { socketService } from '../../../services/socketService';

export const ChatBox: React.FC<{ isDrawerMode?: boolean }> = ({ isDrawerMode = false }) => {
    const [message, setMessage] = useState('');
    const room = useGameStore(state => state.room);
    const messages = useGameStore(state => state.messages);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = message.trim();
        if (!trimmed || !room) return;

        socketService.sendChatMessage(room.id, trimmed);
        setMessage('');
    };

    return (
        <div className={isDrawerMode ? "" : "chat-box-area"} style={{
            ...(isDrawerMode ? { pointerEvents: 'none' } : {}),
            background: 'var(--surface)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}>
            {!isDrawerMode && (
                <div style={{
                    padding: '12px',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    fontWeight: 'bold',
                    textAlign: 'center',
                    letterSpacing: '0.5px',
                    color: 'var(--text-main)'
                }}>
                    Chat & Guesses
                </div>
            )}

            <div className="chat-messages">
                {messages.map((msg, i) => (
                    <div key={i} style={{
                        padding: '6px 8px',
                        borderRadius: 'var(--radius-sm)',
                        background: msg.type === 'system' ? 'rgba(255, 255, 255, 0.05)' :
                            msg.type === 'success' ? 'rgba(34, 197, 94, 0.2)' :
                                msg.type === 'close' ? 'rgba(234, 179, 8, 0.2)' :
                                    msg.type === 'RED' ? 'rgba(239, 68, 68, 0.15)' :
                                        msg.type === 'BLUE' ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                        color: msg.type === 'success' ? '#4ade80' :
                            msg.type === 'system' ? '#94a3b8' :
                                msg.type === 'close' ? '#facc15' :
                                    msg.type === 'RED' ? '#fca5a5' :
                                        msg.type === 'BLUE' ? '#93c5fd' : 'white',
                        fontStyle: (msg.type === 'system' || msg.type === 'close') ? 'italic' : 'normal',
                        fontWeight: msg.type === 'close' ? 'bold' : 'normal'
                    }}>
                        {msg.playerName && <span style={{ fontWeight: 'bold', marginRight: '4px' }}>{msg.playerName}:</span>}
                        {msg.text}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {!isDrawerMode && (
                <form onSubmit={handleSend} style={{
                    padding: '12px',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    display: 'flex',
                    gap: '8px',
                    background: 'rgba(0,0,0,0.1)'
                }}>
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Type your guess here..."
                        style={{
                            flex: 1,
                            padding: '10px 16px',
                            borderRadius: '24px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--text-main)',
                            outline: 'none',
                            fontSize: '14px',
                            transition: 'all 0.2s ease'
                        }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                        onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                    <button type="submit" className="primary" disabled={!message.trim()} style={{
                        borderRadius: '24px',
                        padding: '8px 20px',
                        fontWeight: '600',
                        opacity: !message.trim() ? 0.5 : 1
                    }}>
                        Send
                    </button>
                </form>
            )}
        </div>
    );
};
