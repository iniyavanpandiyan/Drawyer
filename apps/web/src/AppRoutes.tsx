import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Lobby } from './features/lobby/components/Lobby';
import { Game } from './features/game/components/Game';

export const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <div style={{ display: 'flex', flex: 1, flexDirection: 'column', padding: '16px', gap: '16px', height: '100%' }}>
                <header>
                    <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', color: 'var(--primary)' }}>Drawyer</h1>
                </header>

                <main style={{ flex: 1, overflow: 'hidden' }}>
                    <Routes>
                        <Route path="/" element={<Lobby />} />
                        <Route path="/room/:roomId" element={<Lobby />} />
                        <Route path="/game/:roomId" element={<Game />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
};
