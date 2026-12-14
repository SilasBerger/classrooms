import { mdiDeleteSweep, mdiPause, mdiPlay, mdiRestart, mdiStepForward } from '@mdi/js';
import Button from '@tdev-components/shared/Button';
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
            <Button
                icon={mdiDeleteSweep}
                color="red"
                onClick={() => doc.clearProgram()}
                disabled={doc.isPlaying || !doc.canEdit}
                title="Programm löschen"
                className={styles.clear}
            />
        </div>
    );
});

export default Controls;
