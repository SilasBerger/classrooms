import { mdiDeleteSweep, mdiPause, mdiPlay, mdiRestart, mdiRestore, mdiStepForward } from '@mdi/js';
import Button from '@tdev-components/shared/Button';
import { Confirm } from '@tdev-components/shared/Button/Confirm';
import clsx from 'clsx';
import { observer } from 'mobx-react-lite';
import RoboGame from '../../../models/RoboGame';
import parentStyles from '../styles.module.scss';
import styles from './styles.module.scss';

interface Props {
    doc: RoboGame;
    highlightPlay?: boolean;
}

const Controls = observer((props: Props) => {
    const { doc } = props;

    return (
        <div className={styles.controls}>
            {doc.isPlaying ? (
                <Button icon={mdiPause} onClick={() => doc.pause()} title="Anhalten" />
            ) : (
                <Button
                    icon={mdiPlay}
                    color="green"
                    onClick={() => doc.play()}
                    title="Starten"
                    className={clsx(props.highlightPlay && parentStyles.pulse)}
                />
            )}
            <Button icon={mdiStepForward} onClick={() => doc.stepOnce()} title="Ein Schritt" />
            <Button icon={mdiRestart} onClick={() => doc.resetRun()} title="Zurück zum Start" />
            {doc.solved ? (
                <Confirm
                    text="Zurücksetzen"
                    title="Programm löschen und das Rätsel neu beginnen"
                    icon={mdiRestore}
                    iconSide="left"
                    color="secondary"
                    confirmText="Wirklich zurücksetzen?"
                    confirmColor="red"
                    onConfirm={() => doc.clearProgram()}
                    disabled={doc.isPlaying || !doc.canEdit}
                    className={styles.clear}
                />
            ) : (
                <Button
                    icon={mdiDeleteSweep}
                    color="red"
                    onClick={() => doc.clearProgram()}
                    disabled={doc.isPlaying || !doc.canEditProgram}
                    title="Programm löschen"
                    className={styles.clear}
                />
            )}
        </div>
    );
});

export default Controls;
