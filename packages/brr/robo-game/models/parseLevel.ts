import { Direction, Level, Position, Tile, TileColor } from './types';

const COLOR_CODES: Record<string, TileColor> = { r: 'red', g: 'green', b: 'blue' };
const DIRECTION_CODES: Record<string, Direction> = { '^': 'up', '>': 'right', v: 'down', '<': 'left' };

/**
 * One token per cell, separated by whitespace:
 * `.` no tile, `r`/`g`/`b` a tile of that color, uppercase `R`/`G`/`B` a tile with a star.
 * The robot's start is marked by a direction after the color, e.g. `b>`.
 */
const CELL_PATTERN = /^([rgbRGB.])([\^>v<]?)$/;

interface Robot {
    start: Position;
    direction: Direction;
}

export const parseLevel = (source: string): Level => {
    const rows = source
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => line.split(/\s+/));
    const errors: string[] = [];
    const robots: Robot[] = [];

    const tiles = rows.map((row, y) =>
        row.map((token, x) => {
            const match = CELL_PATTERN.exec(token);
            if (!match) {
                errors.push(`Unbekanntes Feld «${token}» in Zeile ${y + 1}.`);
                return null;
            }
            const [, tileCode, directionCode] = match;
            const tile = parseTile(tileCode);
            if (directionCode) {
                robots.push({ start: { x, y }, direction: DIRECTION_CODES[directionCode] });
                if (!tile) {
                    errors.push(`Der Roboter steht in Zeile ${y + 1} nicht auf einem Feld.`);
                }
            }
            return tile;
        })
    );

    const hasStars = tiles.some((row) => row.some((tile) => tile?.star));
    if (!hasStars) {
        errors.push('Das Level hat keine Sterne.');
    }
    if (robots.length !== 1) {
        errors.push(`Das Level braucht genau einen Roboter, gefunden: ${robots.length}.`);
    }

    const robot = robots[0] ?? { start: { x: 0, y: 0 }, direction: 'right' };
    return {
        width: Math.max(0, ...rows.map((row) => row.length)),
        height: rows.length,
        tiles,
        start: robot.start,
        direction: robot.direction,
        errors
    };
};

const parseTile = (code: string): Tile | null => {
    if (code === '.') {
        return null;
    }
    return { color: COLOR_CODES[code.toLowerCase()], star: code !== code.toLowerCase() };
};
