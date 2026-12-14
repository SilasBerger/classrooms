import RoboGame from './models/RoboGame';
import { Program } from './models/types';

export interface RoboGameData {
    program: Program;
    solved: boolean;
}

declare module '@tdev-api/document' {
    export interface TaskableDocumentMapping {
        ['robo_game']: RoboGameData;
    }
    export interface TaskableTypeModelMapping {
        ['robo_game']: RoboGame;
    }
}
