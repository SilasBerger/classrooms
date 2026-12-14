import { TypeDataMapping } from '@tdev-api/document';
import { TypeMeta } from '@tdev-models/DocumentRoot';
import { parseLevel } from './parseLevel';
import { Command, Level, Program, TILE_COLORS } from './types';

export interface MetaInit {
    readonly?: boolean;
    /** the level, see `parseLevel` for the format; boards separated by a line `---` share one program */
    level: string;
    /** number of slots per function, `[5, 3]` means F1 with 5 and F2 with 3 slots */
    functions: number[];
    /** offer calls of functions, by default only when there is more than one function */
    calls: boolean;
    /** offer painting tiles */
    paint: boolean;
    /** offer color conditions on instructions */
    conditions: boolean;
    /** guide through the first steps with hints */
    tutorial: boolean;
}

const DEFAULT_FUNCTIONS = [5];
const BOARD_SEPARATOR = /^\s*-{3,}\s*$/m;

export class ModelMeta extends TypeMeta<'robo_game'> {
    readonly type = 'robo_game';
    readonly levels: Level[];
    readonly functionSizes: number[];
    readonly allowCalls: boolean;
    readonly allowPaint: boolean;
    readonly allowConditions: boolean;
    readonly showTutorial: boolean;

    constructor(props: Partial<MetaInit>) {
        super('robo_game', props);
        this.levels = (props.level ?? '').split(BOARD_SEPARATOR).map(parseLevel);
        this.functionSizes = props.functions?.length ? props.functions : DEFAULT_FUNCTIONS;
        this.allowCalls = props.calls ?? this.functionSizes.length > 1;
        this.allowPaint = !!props.paint;
        this.allowConditions = !!props.conditions;
        this.showTutorial = !!props.tutorial;
    }

    get levelErrors(): string[] {
        if (this.levels.length === 1) {
            return this.levels[0].errors;
        }
        return this.levels.flatMap((level, idx) =>
            level.errors.map((error) => `Spielfeld ${idx + 1}: ${error}`)
        );
    }

    get commands(): Command[] {
        const commands: Command[] = [{ kind: 'forward' }, { kind: 'left' }, { kind: 'right' }];
        if (this.allowCalls) {
            commands.push(...this.functionSizes.map((_, fn) => ({ kind: 'call' as const, fn })));
        }
        if (this.allowPaint) {
            commands.push(...TILE_COLORS.map((color) => ({ kind: 'paint' as const, color })));
        }
        return commands;
    }

    /** Fits a stored program to the current function sizes, e.g. after the level was changed. */
    normalize(program: Program): Program {
        return this.functionSizes.map((size, fn) =>
            Array.from({ length: size }, (_, slot) => program[fn]?.[slot] ?? null)
        );
    }

    get defaultData(): TypeDataMapping['robo_game'] {
        return {
            program: this.normalize([]),
            solved: false
        };
    }
}
