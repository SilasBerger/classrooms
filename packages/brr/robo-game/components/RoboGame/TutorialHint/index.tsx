import { mdiSchool } from '@mdi/js';
import Icon from '@mdi/react';
import { TutorialStep } from '../../../models/types';
import styles from './styles.module.scss';

interface Props {
    step: TutorialStep;
}

const HINTS: Record<TutorialStep, string> = {
    selectSlot: 'Schritt 1: Klicken Sie im Programm auf das erste leere Kästchen.',
    chooseCommand:
        'Schritt 2: Wählen Sie unten bei «Befehle» einen Befehl. Er landet im markierten Kästchen.',
    fillProgram:
        'Schritt 3: Füllen Sie die übrigen Kästchen, bis der Roboter zum Stern kommt. Falscher Befehl? Kästchen anklicken und einen anderen wählen.',
    start: 'Schritt 4: Starten Sie das Programm mit ▶.',
    running:
        'Der Roboter führt jetzt einen Befehl nach dem anderen aus. Der aktuelle Befehl ist gelb umrandet.',
    failed: 'Nicht ganz. Ändern Sie das Programm und starten Sie es nochmals.',
    solved: 'Geschafft! Jetzt sind Sie bereit für die Rätsel.'
};

const TutorialHint = (props: Props) => {
    return (
        <div className={styles.hint}>
            <Icon path={mdiSchool} size={0.9} />
            <span>{HINTS[props.step]}</span>
        </div>
    );
};

export default TutorialHint;
