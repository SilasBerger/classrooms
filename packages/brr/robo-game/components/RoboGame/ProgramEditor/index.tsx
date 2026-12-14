import clsx from 'clsx';
import { observer } from 'mobx-react-lite';
import RoboGame from '../../../models/RoboGame';
import CommandIcon from '../CommandIcon';
import parentStyles from '../styles.module.scss';
import styles from './styles.module.scss';

interface Props {
    doc: RoboGame;
    highlightFirstSlot?: boolean;
}

const ProgramEditor = observer((props: Props) => {
    const { doc } = props;
    // with several boards, conditional calls can make the boards run different slots;
    // while running, boards that are already finished no longer show their last slot
    const executed = (doc.activeRuns ?? [])
        .filter((run) => doc.runStatus !== 'running' || !run.isFinished)
        .map((run) => run.executed)
        .filter((slot) => !!slot);

    return (
        <div className={styles.program}>
            {doc.slots.map((slots, fn) => (
                <div key={fn} className={styles.function}>
                    <span className={styles.label}>F{fn + 1}</span>
                    {slots.map((slot, idx) => {
                        const isSelected = doc.selectedSlot?.fn === fn && doc.selectedSlot.slot === idx;
                        const executedHere = executed.filter((ex) => ex.fn === fn && ex.slot === idx);
                        const isExecuted = executedHere.length > 0;
                        const isSkipped = isExecuted && executedHere.every((ex) => ex.skipped);
                        return (
                            <button
                                key={idx}
                                type="button"
                                className={clsx(
                                    styles.slot,
                                    slot?.condition && styles[slot.condition],
                                    isSelected && styles.selected,
                                    isExecuted && styles.executed,
                                    isSkipped && styles.skipped,
                                    props.highlightFirstSlot && fn === 0 && idx === 0 && parentStyles.pulse
                                )}
                                onClick={() => doc.selectSlot(isSelected ? null : { fn, slot: idx })}
                                disabled={doc.isPlaying || !doc.canEditProgram}
                                title={`F${fn + 1}, Platz ${idx + 1}`}
                            >
                                {slot && <CommandIcon command={slot.command} />}
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );
});

export default ProgramEditor;
