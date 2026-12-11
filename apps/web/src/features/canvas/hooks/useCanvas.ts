import { useRef, useEffect, useState, MouseEvent, TouchEvent, useCallback } from 'react';
import { Point, BrushSettings, StrokeAction } from '../types/canvas.types';
import { useGameStore } from '../../../store/gameStore';
import { socketService } from '../../../services/socketService';
import { Team } from '../../../types/game.types';

export const useCanvas = (team?: Team) => {
    const clearTrigger = useGameStore(state =>
        team === 'RED' ? state.clearTriggerRed :
            team === 'BLUE' ? state.clearTriggerBlue :
                state.clearTrigger
    );

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [settings, setSettings] = useState<BrushSettings>({
        color: '#000000',
        size: 5,
        tool: 'brush',
    });

    // To handle undo/redo, we keep track of image data snapshots
    const [history, setHistory] = useState<ImageData[]>([]);
    const [historyStep, setHistoryStep] = useState(-1);

    const getCanvas = () => canvasRef.current;
    const getContext = () => canvasRef.current?.getContext('2d', { willReadFrequently: true });

    // Helper to convert hex to RGB
    const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
            a: 255
        } : { r: 0, g: 0, b: 0, a: 255 };
    };

    const floodFill = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, startX: number, startY: number, fillColor: string) => {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const startPos = (startY * canvas.width + startX) * 4;
        const startR = data[startPos];
        const startG = data[startPos + 1];
        const startB = data[startPos + 2];
        const startA = data[startPos + 3];

        const targetColor = hexToRgb(fillColor);

        if (startR === targetColor.r && startG === targetColor.g && startB === targetColor.b && startA === targetColor.a) {
            return; // Same color, don't fill
        }

        const tolerance = 64; // Tolerance for anti-aliasing (0-255)
        const matchStartColor = (pos: number) => {
            const r = data[pos];
            const g = data[pos + 1];
            const b = data[pos + 2];
            const a = data[pos + 3];

            // Calculate simple difference
            return Math.abs(r - startR) <= tolerance &&
                Math.abs(g - startG) <= tolerance &&
                Math.abs(b - startB) <= tolerance &&
                Math.abs(a - startA) <= tolerance;
        };

        const colorPixel = (pos: number) => {
            data[pos] = targetColor.r;
            data[pos + 1] = targetColor.g;
            data[pos + 2] = targetColor.b;
            data[pos + 3] = targetColor.a;
        };

        const pixelStack = [[startX, startY]];

        while (pixelStack.length) {
            const newPos = pixelStack.pop()!;
            const x = newPos[0];
            let y = newPos[1];
            let pixelPos = (y * canvas.width + x) * 4;

            while (y-- >= 0 && matchStartColor(pixelPos)) {
                pixelPos -= canvas.width * 4;
            }
            pixelPos += canvas.width * 4;
            ++y;

            let reachLeft = false;
            let reachRight = false;

            while (y++ < canvas.height - 1 && matchStartColor(pixelPos)) {
                colorPixel(pixelPos);

                if (x > 0) {
                    if (matchStartColor(pixelPos - 4)) {
                        if (!reachLeft) {
                            pixelStack.push([x - 1, y]);
                            reachLeft = true;
                        }
                    } else if (reachLeft) {
                        reachLeft = false;
                    }
                }

                if (x < canvas.width - 1) {
                    if (matchStartColor(pixelPos + 4)) {
                        if (!reachRight) {
                            pixelStack.push([x + 1, y]);
                            reachRight = true;
                        }
                    } else if (reachRight) {
                        reachRight = false;
                    }
                }
                pixelPos += canvas.width * 4;
            }
        }

        ctx.putImageData(imageData, 0, 0);
    };

    useEffect(() => {
        const canvas = getCanvas();
        if (!canvas) return;

        let timeoutId: NodeJS.Timeout;

        const handleResize = () => {
            if (!canvas) return;
            const ctx = getContext();
            if (!ctx) return;

            if (canvas.width > 0 && canvas.height > 0) {
                ctx.getImageData(0, 0, canvas.width, canvas.height); // Keep call if it has side-effects, else remove entirely
            }

            // Update physical pixel size directly from the active canvas box model size
            if (canvas.clientWidth === 0 || canvas.clientHeight === 0) return;

            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;

            // Set background and properties
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // We must wait briefly to let React catch up before restoring, 
            // or we could just immediately draw old content scaled. 
            // For a drawing app, standard approach is stretching old content or placing it top-left.
            // Since we use normalized coordinates (0..1), we should really re-run all strokes to be perfect.
            // But an easy approximation is to redraw the current history snapshot stretched or centered.
            setHistoryStep(prevStep => {
                // Trigger the effect that restores history
                return prevStep;
            });
        };

        // Initial setup
        handleResize();
        // Since resize observer fires on mount, we can let it handle initial setup
        const observer = new ResizeObserver(() => {
            // Debounce resize to avoid excessive repaints
            clearTimeout(timeoutId);
            timeoutId = setTimeout(handleResize, 100);
        });

        observer.observe(canvas);

        return () => {
            observer.disconnect();
            clearTimeout(timeoutId);
        };
    }, []);

    const saveSnapshot = () => {
        const canvas = getCanvas();
        const ctx = getContext();
        if (!canvas || !ctx) return;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const newHistory = history.slice(0, historyStep + 1);
        newHistory.push(imageData);
        setHistory(newHistory);
        setHistoryStep(newHistory.length - 1);
    };

    const undo = () => {
        if (historyStep > 0) {
            setHistoryStep(prev => prev - 1);
        }
    };

    const redo = () => {
        if (historyStep < history.length - 1) {
            setHistoryStep(prev => prev + 1);
        }
    };

    // Restore snapshot when history step changes or when layout shifts
    useEffect(() => {
        const canvas = getCanvas();
        const ctx = getContext();
        if (!canvas || !ctx) return;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (historyStep >= 0 && history[historyStep]) {
            // To properly handle resizes, we temporarily draw the ImageData to an offscreen canvas
            // and drawImage it to the main canvas so it scales if the dimensions changed.
            const offscreen = document.createElement('canvas');
            const offCtx = offscreen.getContext('2d');
            const imgData = history[historyStep];
            if (offCtx && imgData.width > 0 && imgData.height > 0) {
                offscreen.width = imgData.width;
                offscreen.height = imgData.height;
                offCtx.putImageData(imgData, 0, 0);

                // Draw scaled to current canvas size
                ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);
            }
        } else if (history.length === 0) {
            // Setup initial snapshot if blank
            saveSnapshot();
        }
    }, [historyStep, history]);

    const drawAction = useCallback((action: StrokeAction, isRemote = false) => {
        const ctx = getContext();
        if (!ctx) return;

        // Emit locally-originated strokes to the server
        if (!isRemote) {
            const room = useGameStore.getState().room;
            if (room) {
                socketService.emitStroke(room.id, action, team);
            }
        }

        if (action.type === 'CLEAR') {
            const canvas = getCanvas()!;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            saveSnapshot();
            return;
        }

        const canvas = getCanvas()!;

        // Denormalize points and size safely
        let actX = 0;
        let actY = 0;
        let actSize = 5;

        if ('point' in action) {
            actX = action.point.x * canvas.width;
            actY = action.point.y * canvas.height;
        }

        if ('settings' in action) {
            actSize = action.settings.size * (canvas.width / 1000);
        }

        if (action.type === 'FILL') {
            if ('settings' in action) {
                floodFill(ctx, canvas, Math.round(actX), Math.round(actY), action.settings.color);
                saveSnapshot();
            }
            return;
        }

        if (action.type === 'DRAW_START') {
            ctx.beginPath();
            ctx.moveTo(actX, actY);
            if ('settings' in action) {
                if (action.settings.tool === 'eraser') {
                    ctx.strokeStyle = '#ffffff';
                } else {
                    ctx.strokeStyle = action.settings.color;
                }
            }
            ctx.lineWidth = actSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineTo(actX, actY);
            ctx.stroke();
            setIsDrawing(true);
        } else if (action.type === 'DRAW_MOVE' && isDrawing) {
            if ('settings' in action) {
                if (action.settings.tool === 'eraser') {
                    ctx.strokeStyle = '#ffffff';
                } else {
                    ctx.strokeStyle = action.settings.color;
                }
            }
            ctx.lineWidth = actSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineTo(actX, actY);
            ctx.stroke();
        } else if (action.type === 'DRAW_END') {
            ctx.closePath();
            setIsDrawing(false);
            saveSnapshot();
        }
    }, [isDrawing, history, historyStep]);

    // Listen to remote strokes from global store
    useEffect(() => {
        const unsubscribe = useGameStore.subscribe((state, prevState) => {
            let currentStrokes, prevStrokes;
            if (team === 'RED') {
                currentStrokes = state.remoteStrokesRed;
                prevStrokes = prevState.remoteStrokesRed;
            } else if (team === 'BLUE') {
                currentStrokes = state.remoteStrokesBlue;
                prevStrokes = prevState.remoteStrokesBlue;
            } else {
                currentStrokes = state.remoteStrokes;
                prevStrokes = prevState.remoteStrokes;
            }

            if (currentStrokes.length > prevStrokes.length) {
                const newStrokes = currentStrokes.slice(prevStrokes.length);
                newStrokes.forEach(stroke => {
                    drawAction(stroke, true);
                });
            }
        });
        return () => unsubscribe();
    }, [drawAction, team]);

    const getCoordinates = (e: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>): Point => {
        const canvas = getCanvas();
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();

        let clientX, clientY;
        if ('touches' in e) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        // Return coordinates normalized from 0.0 to 1.0 to ensure 
        // they scale proportionally on devices of different aspect ratios.
        return {
            x: (clientX - rect.left) / rect.width,
            y: (clientY - rect.top) / rect.height,
        };
    };

    // Auto-clear canvas on new round using clearTrigger from store
    useEffect(() => {
        if (clearTrigger > 0) {
            const canvas = getCanvas();
            const ctx = getContext();
            if (canvas && ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                setHistoryStep(-1);
                setHistory([]);
                setTimeout(saveSnapshot, 10); // Deferred slightly to allow state reset
            }
        }
    }, [clearTrigger]);

    const isCurrentDrawer = () => {
        const state = useGameStore.getState();
        if (!state.room || !state.socketId) return true; // allow testing outside room
        // If game hasn't started, maybe block drawing?
        if (state.room.state === 'WAITING') return true;

        if (state.room.mode === 'DRAW_BATTLE') {
            if (team === 'RED') return state.room.currentDrawerIdRed === state.socketId;
            if (team === 'BLUE') return state.room.currentDrawerIdBlue === state.socketId;
            return false;
        }

        // In-game, only current drawer can draw
        return state.room.currentDrawerId === state.socketId;
    };

    const startDrawing = (e: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
        if (!isCurrentDrawer()) return;

        const point = getCoordinates(e);
        if (settings.tool === 'fill') {
            drawAction({ type: 'FILL', point, settings });
            return;
        }
        drawAction({ type: 'DRAW_START', point, settings });
    };

    const continueDrawing = (e: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing || !isCurrentDrawer()) return;

        const point = getCoordinates(e);
        drawAction({ type: 'DRAW_MOVE', point, settings });
    };

    const stopDrawing = () => {
        if (isDrawing && isCurrentDrawer()) {
            drawAction({ type: 'DRAW_END' });
        }
    };

    const clearCanvas = () => {
        if (!isCurrentDrawer()) return;
        const room = useGameStore.getState().room;
        if (room) {
            socketService.clearCanvasRequest(room.id, team);
        }
        drawAction({ type: 'CLEAR' });
    };

    return {
        canvasRef,
        settings,
        setSettings,
        handlers: {
            onMouseDown: startDrawing,
            onMouseMove: continueDrawing,
            onMouseUp: stopDrawing,
            onMouseOut: stopDrawing,
            onTouchStart: startDrawing,
            onTouchMove: continueDrawing,
            onTouchEnd: stopDrawing,
            onTouchCancel: stopDrawing,
        },
        undo,
        redo,
        clearCanvas,
        canUndo: historyStep > 0,
        canRedo: historyStep < history.length - 1,
    };
};
