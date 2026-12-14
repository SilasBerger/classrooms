import { action, computed, observable, observableRef } from 'mobx';
import { Command, Direction, DIRECTIONS, Level, Position, Program, SlotRef, TileColor } from './types';

export type RunStatus = 'idle' | 'running' | 'solved' | 'failed';

export interface ExecutedSlot extends SlotRef {
    /** the condition did not match the tile color, so the instruction was skipped */
    skipped: boolean;
}

interface Frame {
    fn: number;
    pc: number;
}

const MAX_STEPS = 1000;
const MAX_CALL_DEPTH = 100;

const MOVES: Record<Direction, Position> = {
    up: { x: 0, y: -1 },
    right: { x: 1, y: 0 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }
};

const positionKey = (pos: Position) => `${pos.x}/${pos.y}`;

/**
 * Executes a program on a level, one instruction per `step()`.
 * The robot starts with F1; calls of a function that is about to return replace its frame,
 * so a function calling itself at its end loops without filling the stack.
 */
class RoboRun {
    readonly level: Level;
    readonly program: Program;
    private readonly stack: Frame[] = [{ fn: 0, pc: 0 }];

    @observable accessor status: RunStatus = 'idle';
    @observable accessor message: string = '';
    @observable accessor stepCount: number = 0;
    @observableRef accessor position: Position;
    /** quarter turns clockwise from «up», not wrapped so turning animates the short way */
    @observable accessor heading: number;
    @observableRef accessor executed: ExecutedSlot | null = null;
    paintedColors = observable.map<string, TileColor>();
    remainingStars = observable.set<string>();

    constructor(level: Level, program: Program) {
        this.level = level;
        this.program = program;
        this.position = level.start;
        this.heading = DIRECTIONS.indexOf(level.direction);
        level.tiles.forEach((row, y) =>
            row.forEach((tile, x) => {
                if (tile?.star) {
                    this.remainingStars.add(positionKey({ x, y }));
                }
            })
        );
        this.remainingStars.delete(positionKey(level.start));
    }

    @computed
    get direction(): Direction {
        return DIRECTIONS[((this.heading % 4) + 4) % 4];
    }

    @computed
    get isFinished() {
        return this.status === 'solved' || this.status === 'failed';
    }

    colorAt(pos: Position): TileColor | null {
        const tile = this.level.tiles[pos.y]?.[pos.x];
        if (!tile) {
            return null;
        }
        return this.paintedColors.get(positionKey(pos)) ?? tile.color;
    }

    hasStarAt(pos: Position) {
        return this.remainingStars.has(positionKey(pos));
    }

    @action
    step() {
        if (this.isFinished) {
            return;
        }
        this.status = 'running';
        const next = this.nextSlot();
        if (!next) {
            this.executed = null;
            return this.fail('Das Programm ist fertig, aber es fehlen noch Sterne.');
        }
        this.stepCount += 1;
        if (this.stepCount > MAX_STEPS) {
            return this.fail(`Nach ${MAX_STEPS} Schritten abgebrochen.`);
        }

        const instruction = this.program[next.fn][next.slot]!;
        const skipped = !!instruction.condition && instruction.condition !== this.colorAt(this.position);
        this.executed = { ...next, skipped };
        if (!skipped) {
            this.execute(instruction.command);
        }
    }

    /** Advances the program counter to the next filled slot and returns it. */
    private nextSlot(): SlotRef | null {
        while (this.stack.length > 0) {
            const frame = this.stack[this.stack.length - 1];
            const slots = this.program[frame.fn] ?? [];
            if (frame.pc >= slots.length) {
                this.stack.pop();
                continue;
            }
            const slot = frame.pc;
            frame.pc += 1;
            if (slots[slot]) {
                return { fn: frame.fn, slot };
            }
        }
        return null;
    }

    private execute(command: Command) {
        switch (command.kind) {
            case 'forward':
                return this.moveForward();
            case 'left':
                this.heading -= 1;
                return;
            case 'right':
                this.heading += 1;
                return;
            case 'paint':
                this.paintedColors.set(positionKey(this.position), command.color);
                return;
            case 'call':
                return this.call(command.fn);
        }
    }

    private moveForward() {
        const move = MOVES[this.direction];
        const target = { x: this.position.x + move.x, y: this.position.y + move.y };
        if (!this.colorAt(target)) {
            return this.fail('Der Roboter ist vom Weg abgekommen.');
        }
        this.position = target;
        this.remainingStars.delete(positionKey(target));
        if (this.remainingStars.size === 0) {
            this.status = 'solved';
            this.message = 'Geschafft! Alle Sterne sind eingesammelt.';
        }
    }

    private call(fn: number) {
        if (!this.program[fn]) {
            return this.fail(`F${fn + 1} gibt es nicht.`);
        }
        this.dropReturnedFrames();
        if (this.stack.length >= MAX_CALL_DEPTH) {
            return this.fail('Zu viele verschachtelte Aufrufe.');
        }
        this.stack.push({ fn, pc: 0 });
    }

    /** Pops frames that have no instruction left, see the class comment. */
    private dropReturnedFrames() {
        while (this.stack.length > 0) {
            const frame = this.stack[this.stack.length - 1];
            const rest = (this.program[frame.fn] ?? []).slice(frame.pc);
            if (rest.some((slot) => slot)) {
                return;
            }
            this.stack.pop();
        }
    }

    private fail(message: string) {
        this.status = 'failed';
        this.message = message;
    }
}

export default RoboRun;
