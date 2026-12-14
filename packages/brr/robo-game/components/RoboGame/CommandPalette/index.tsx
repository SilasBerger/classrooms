import { mdiCancel, mdiDelete } from '@mdi/js';
import Icon from '@mdi/react';
import clsx from 'clsx';
import { observer } from 'mobx-react-lite';
import RoboGame from '../../../models/RoboGame';
import { TILE_COLORS } from '../../../models/types';
import CommandIcon, { commandTitle } from '../CommandIcon';
import parentStyles from '../styles.module.scss';
import styles from './styles.module.scss';

interface Props {
    doc: RoboGame;
    highlight?: boolean;
}

const COLOR_NAMES = { red: 'rot', green: 'grün', blue: 'blau' } as const;

const CommandPalette = observer((props: Props) => {
    const { doc } = props;
    const { meta } = doc;
    const selected = doc.selectedSlot && doc.slotAt(doc.selectedSlot);
    const disabled = !doc.selectedSlot || doc.isPlaying || !doc.canEdit;

    return (
        <fieldset className={clsx(styles.palette, props.highlight && parentStyles.pulse)}>
            <legend className={styles.legend}>Befehle</legend>
            <div className={styles.row}>
                {meta.commands.map((command, idx) => (
                    <button
                        key={idx}
                        type="button"
                        className={styles.button}
                        onClick={() => doc.placeCommand(command)}
                        disabled={disabled}
                        aria-label={commandTitle(command)}
                    >
                        <CommandIcon command={command} />
                    </button>
                ))}
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => doc.clearSelectedSlot()}
                    disabled={disabled || !selected}
                    title="Befehl löschen"
                >
                    <Icon path={mdiDelete} size={0.8} />
                </button>
            </div>
            {meta.allowConditions && (
                <div className={styles.row}>
                    <span className={styles.label}>nur wenn:</span>
                    <button
                        type="button"
                        className={clsx(styles.button, !selected?.condition && styles.active)}
                        onClick={() => doc.setCondition(undefined)}
                        disabled={disabled || !selected}
                        title="immer ausführen"
                    >
                        <Icon path={mdiCancel} size={0.8} />
                    </button>
                    {TILE_COLORS.map((color) => (
                        <button
                            key={color}
                            type="button"
                            className={clsx(
                                styles.button,
                                styles[color],
                                selected?.condition === color && styles.active
                            )}
                            onClick={() => doc.setCondition(color)}
                            disabled={disabled || !selected}
                            title={`nur auf ${COLOR_NAMES[color]}en Feldern`}
                        />
                    ))}
                </div>
            )}
        </fieldset>
    );
});

export default CommandPalette;
