export type GameMode = 'LOBBY' | 'DRAWASAURUS' | 'DRAW_BATTLE';
export type WordCategory = 'CLASSIC' | 'POP_CULTURE' | 'ANIMALS' | 'TAMIL_SPECIALS';

export type GameState = 'WAITING' | 'ROUND_START' | 'DRAWING' | 'ROUND_END' | 'GAME_OVER';

export type Team = 'RED' | 'BLUE';

export type Player = {
    id: string;
    name: string;
    score: number;
    team?: Team; // Only for Draw Battle
};

export type Room = {
    id: string;
    mode: GameMode;
    wordCategory: WordCategory;
    state: GameState;
    players: Player[];
    currentDrawerId?: string;
    currentWord?: string; // Only visible to drawer (or guessers when round ends)
    wordLength?: number;
    roundStartTime?: number;
    roundEndTime?: number;
    guessedPlayers?: string[];
    headstartPlayerId?: string;

    // Draw Battle State
    currentDrawerIdRed?: string;
    currentDrawerIdBlue?: string;
    currentWordRed?: string;
    currentWordBlue?: string;
    guessedTeam?: Team; // Which team guessed first
    redPoints?: number;
    bluePoints?: number;
};
