import Icon from '@mdi/react';
import { mdiBgColor, mdiColor, mdiIcon } from '@tdev-components/documents/TaskState';
import { observer } from 'mobx-react-lite';
import RoboGame from '../../../models/RoboGame';
import styles from './styles.module.scss';

interface Props {
    doc: RoboGame;
}

const TITLES = {
    checked: 'Gelöst',
    'progress-check': 'In Arbeit',
    unset: 'Noch nicht begonnen'
} as const;

/** Looks like a readonly TaskState: the state follows from the program, it cannot be clicked. */
const SolveState = observer((props: Props) => {
    const state = props.doc.taskState;
    return (
        <span
            className={styles.state}
            style={{ backgroundColor: `var(${mdiBgColor[state]})` }}
            title={TITLES[state as keyof typeof TITLES]}
        >
            <Icon path={mdiIcon[state]} size={1} color={mdiColor[state]} />
        </span>
    );
});

export default SolveState;
