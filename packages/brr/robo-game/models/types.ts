export type TileColor = 'red' | 'green' | 'blue';
export type Direction = 'up' | 'right' | 'down' | 'left';

export type Command =
    | { kind: 'forward' }
    | { kind: 'left' }
    | { kind: 'right' }
    | { kind: 'call'; fn: number }
    | { kind: 'paint'; color: TileColor };

export interface Instruction {
    command: Command;
    /** the instruction only runs when the robot stands on a tile of this color */
    condition?: TileColor;
}

export type Slot = Instruction | null;
/** one list of slots per function: `program[0]` is F1 */
export type Program = Slot[][];

export interface Position {
    x: number;
    y: number;
}

export interface Tile {
    color: TileColor;
    star: boolean;
}

export interface Level {
    width: number;
    height: number;
    /** `tiles[y][x]`, `null` where there is no tile */
    tiles: (Tile | null)[][];
    start: Position;
    direction: Direction;
    errors: string[];
}

export interface SlotRef {
    fn: number;
    slot: number;
}

export const TILE_COLORS: readonly TileColor[] = ['red', 'green', 'blue'];
export const COLOR_NAMES: Record<TileColor, string> = { red: 'rot', green: 'grün', blue: 'blau' };
export const DIRECTIONS: readonly Direction[] = ['up', 'right', 'down', 'left'];

export type TutorialStep =
    'selectSlot' | 'chooseCommand' | 'fillProgram' | 'start' | 'running' | 'failed' | 'solved';
