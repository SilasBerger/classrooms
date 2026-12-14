import { mdiFormatPaint } from '@mdi/js';
import Icon from '@mdi/react';
import clsx from 'clsx';
import { Command } from '../../../models/types';
import styles from './styles.module.scss';

interface Props {
    command: Command;
}

const COLOR_NAMES = { red: 'rot', green: 'grün', blue: 'blau' } as const;

export const commandTitle = (command: Command): string => {
    switch (command.kind) {
        case 'forward':
            return 'Vorwärts';
        case 'left':
            return 'Links drehen';
        case 'right':
            return 'Rechts drehen';
        case 'call':
            return `F${command.fn + 1} aufrufen`;
        case 'paint':
            return `Feld ${COLOR_NAMES[command.color]} anmalen`;
    }
};

/** Drawn with one stroke width, so the three movement arrows look alike. Turns are a quarter turn. */
const MOVE_PATHS = {
    forward: 'M12 21 V4 M6 10 L12 4 L18 10',
    left: 'M16 21 V14 A6 6 0 0 0 10 8 H4 M8 4 L4 8 L8 12',
    right: 'M8 21 V14 A6 6 0 0 1 14 8 H20 M16 4 L20 8 L16 12'
} as const;

const CommandIcon = (props: Props) => {
    const { command } = props;
    switch (command.kind) {
        case 'call':
            return (
                <span className={styles.call} title={commandTitle(command)}>
                    F{command.fn + 1}
                </span>
            );
        case 'paint':
            return (
                <span className={clsx(styles.paint, styles[command.color])} title={commandTitle(command)}>
                    <Icon path={mdiFormatPaint} size={0.8} />
                </span>
            );
        default:
            return (
                <svg
                    className={styles.move}
                    viewBox="0 0 24 24"
                    role="img"
                    aria-label={commandTitle(command)}
                >
                    <title>{commandTitle(command)}</title>
                    <path d={MOVE_PATHS[command.kind]} />
                </svg>
            );
    }
};

export default CommandIcon;
