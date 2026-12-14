import { Document as DocumentProps, Factory, StateType, TypeDataMapping } from '@tdev-api/document';
import { mdiColor } from '@tdev-components/EditingOverview';
import { mdiIcon } from '@tdev-components/documents/TaskState';
import iDocument, { Source } from '@tdev-models/iDocument';
import { iTaskableDocument } from '@tdev-models/iTaskableDocument';
import DocumentStore from '@tdev-stores/DocumentStore';
import { action, computed, observable, observableRef } from 'mobx';
import { ModelMeta } from './ModelMeta';
import RoboRun, { RunStatus } from './RoboRun';
import { Command, Program, Slot, SlotRef, TileColor, TutorialStep } from './types';

export type SolveStateType = Extract<StateType, 'unset' | 'progress-check' | 'checked'>;

export const SOLVE_STATE_TITLES: Record<SolveStateType, string> = {
    unset: 'Noch nicht begonnen',
    'progress-check': 'In Arbeit',
    checked: 'Gelöst'
};

export const createModel: Factory<'robo_game'> = (data, store) => {
    return new RoboGame(data, store);
};

const STEP_INTERVAL_MS = 350;

class RoboGame extends iDocument<'robo_game'> implements iTaskableDocument<'robo_game'> {
    readonly hideFromOverview = false;
    @observableRef accessor program: Program;
    @observable accessor solved: boolean;
    @observable accessor scrollTo: boolean = false;

    @observableRef accessor selectedSlot: SlotRef | null = null;
    @observableRef accessor activeRuns: RoboRun[] | null = null;
    @observable accessor isPlaying: boolean = false;
    private timer: ReturnType<typeof setInterval> | null = null;

    constructor(props: DocumentProps<'robo_game'>, store: DocumentStore) {
        super(props, store);
        this.program = props.data?.program ?? [];
        this.solved = props.data?.solved ?? false;
    }

    @action
    setData(data: TypeDataMapping['robo_game'], from: Source, updatedAt?: Date): void {
        this.program = data.program;
        this.solved = data.solved;
        if (from === Source.LOCAL) {
            this.save();
        }
        if (updatedAt) {
            this.updatedAt = new Date(updatedAt);
        }
    }

    get data(): TypeDataMapping['robo_game'] {
        return {
            program: this.program,
            solved: this.solved
        };
    }

    @computed
    get meta(): ModelMeta {
        if (this.root?.type === 'robo_game') {
            return this.root.meta as ModelMeta;
        }
        return new ModelMeta({});
    }

    @computed
    get slots(): Program {
        return this.meta.normalize(this.program);
    }

    /** One run per board: the active ones, or fresh ones at the start position. */
    @computed
    get runs(): RoboRun[] {
        return this.activeRuns ?? this.meta.levels.map((level) => new RoboRun(level, this.slots));
    }

    /** Solved only when the program solves every board, failed as soon as one board fails. */
    @computed
    get runStatus(): RunStatus {
        const statuses = this.runs.map((run) => run.status);
        if (statuses.includes('failed')) {
            return 'failed';
        }
        if (statuses.every((status) => status === 'solved')) {
            return 'solved';
        }
        if (statuses.every((status) => status === 'idle')) {
            return 'idle';
        }
        return 'running';
    }

    @computed
    get isRunFinished() {
        return this.runStatus === 'solved' || this.runStatus === 'failed';
    }

    @computed
    get runMessage(): string {
        const failedIdx = this.runs.findIndex((run) => run.status === 'failed');
        if (failedIdx < 0) {
            return this.runs[0]?.message ?? '';
        }
        const prefix = this.runs.length > 1 ? `Spielfeld ${failedIdx + 1}: ` : '';
        return prefix + this.runs[failedIdx].message;
    }

    /** Where a beginner stands, derived from the program and the run. */
    @computed
    get tutorialStep(): TutorialStep {
        const runStatus = this.runStatus;
        if (runStatus === 'solved' || runStatus === 'failed') {
            return runStatus;
        }
        if (this.activeRuns) {
            return 'running';
        }
        if (this.solved) {
            return 'solved';
        }
        const slots = this.slots.flat();
        const filled = slots.filter((slot) => slot).length;
        if (filled === 0) {
            return this.selectedSlot ? 'chooseCommand' : 'selectSlot';
        }
        return filled < slots.length ? 'fillProgram' : 'start';
    }

    /** A solved program is locked, like a finished quiz; `clearProgram()` unlocks it again. */
    @computed
    get canEditProgram() {
        return this.canEdit && !this.solved;
    }

    /** Shown with the icons of a TaskState, so solving looks like ticking off a task. */
    @computed
    get taskState(): SolveStateType {
        if (this.solved) {
            return 'checked';
        }
        return this.slots.flat().some((slot) => slot) ? 'progress-check' : 'unset';
    }

    /* ---------- editing ---------- */

    @action
    selectSlot(ref: SlotRef | null) {
        if (ref && !this.canEditProgram) {
            return;
        }
        this.selectedSlot = ref;
    }

    @action
    placeCommand(command: Command) {
        const selected = this.selectedSlot;
        if (!selected) {
            return;
        }
        const condition = this.slotAt(selected)?.condition;
        this.setSlot(selected, { command, condition });
        this.selectNextSlot(selected);
    }

    @action
    setCondition(condition: TileColor | undefined) {
        const selected = this.selectedSlot;
        const instruction = selected && this.slotAt(selected);
        if (!instruction) {
            return;
        }
        this.setSlot(selected, { ...instruction, condition });
    }

    @action
    clearSelectedSlot() {
        if (!this.selectedSlot) {
            return;
        }
        this.setSlot(this.selectedSlot, null);
    }

    /** Empties the program and marks the puzzle as unsolved again. */
    @action
    clearProgram() {
        this.resetRun();
        this.selectedSlot = null;
        this.setData({ program: this.meta.normalize([]), solved: false }, Source.LOCAL);
    }

    slotAt(ref: SlotRef): Slot {
        return this.slots[ref.fn]?.[ref.slot] ?? null;
    }

    /* ---------- running ---------- */

    @action
    play() {
        if (this.isRunFinished) {
            this.resetRun();
        }
        if (this.isPlaying) {
            return;
        }
        this.activeRuns = this.runs;
        this.isPlaying = true;
        this.timer = setInterval(() => this.step(), STEP_INTERVAL_MS);
    }

    @action
    pause() {
        this.isPlaying = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    @action
    stepOnce() {
        this.pause();
        if (this.isRunFinished) {
            return;
        }
        this.activeRuns = this.runs;
        this.step();
    }

    /** Stops the run and puts the robots back to the start; not `iDocument.reset()`, the program stays. */
    @action
    resetRun() {
        this.pause();
        this.activeRuns = null;
    }

    @action
    cleanup(deep?: boolean) {
        this.pause();
        super.cleanup(deep);
    }

    /* ---------- iTaskableDocument ---------- */

    get isDone() {
        return this.solved;
    }

    get progress() {
        return this.solved ? 1 : 0;
    }

    get totalSteps() {
        return 1;
    }

    @computed
    get editingIconState() {
        return {
            path: mdiIcon[this.taskState],
            color: `var(${mdiColor[this.taskState]})`,
            title: SOLVE_STATE_TITLES[this.taskState]
        };
    }

    @action
    setScrollTo(scrollTo: boolean) {
        this.scrollTo = scrollTo;
    }

    /* ---------- helpers ---------- */

    @action
    private step() {
        this.runs.forEach((run) => run.step());
        // e.g. a teacher viewing a student's program may run it, but must not mark it solved
        if (this.runStatus === 'solved' && !this.solved && this.canEdit) {
            this.selectedSlot = null;
            this.setData({ program: this.program, solved: true }, Source.LOCAL);
        }
        if (this.isRunFinished) {
            this.pause();
        }
    }

    @action
    private setSlot(ref: SlotRef, slot: Slot) {
        if (!this.canEditProgram) {
            return;
        }
        this.resetRun();
        const program = this.slots.map((slots, fn) =>
            slots.map((current, idx) => (fn === ref.fn && idx === ref.slot ? slot : current))
        );
        this.setData({ program, solved: this.solved }, Source.LOCAL);
    }

    private selectNextSlot(ref: SlotRef) {
        const size = this.slots[ref.fn]?.length ?? 0;
        if (ref.slot + 1 < size) {
            this.selectedSlot = { fn: ref.fn, slot: ref.slot + 1 };
        }
    }
}

export default RoboGame;
