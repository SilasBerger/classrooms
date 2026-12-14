import clsx from 'clsx';
import { observer } from 'mobx-react-lite';
import RoboRun from '../../../models/RoboRun';
import styles from './styles.module.scss';

interface Props {
    run: RoboRun;
}

const CELL = 40;
const GAP = 3;
const STAR_POINTS = '0,-11 3,-4 10,-3 5,2 6,10 0,6 -6,10 -5,2 -10,-3 -3,-4';

const Board = observer((props: Props) => {
    const { run } = props;
    const { width, height, tiles } = run.level;
    const robotX = run.position.x * CELL + CELL / 2;
    const robotY = run.position.y * CELL + CELL / 2;

    return (
        <svg
            className={styles.board}
            viewBox={`${-GAP} ${-GAP} ${width * CELL + 2 * GAP} ${height * CELL + 2 * GAP}`}
            width={width * CELL}
            role="img"
            aria-label="Spielfeld"
        >
            {tiles.map((row, y) =>
                row.map((tile, x) => {
                    if (!tile) {
                        return null;
                    }
                    const pos = { x, y };
                    return (
                        <g key={`${x}/${y}`} transform={`translate(${x * CELL}, ${y * CELL})`}>
                            <rect
                                className={clsx(styles.tile, styles[run.colorAt(pos)!])}
                                x={GAP / 2}
                                y={GAP / 2}
                                width={CELL - GAP}
                                height={CELL - GAP}
                                rx={6}
                            />
                            {run.hasStarAt(pos) && (
                                <polygon
                                    className={styles.star}
                                    points={STAR_POINTS}
                                    transform={`translate(${CELL / 2}, ${CELL / 2})`}
                                />
                            )}
                        </g>
                    );
                })
            )}
            <g
                className={clsx(styles.robot, run.status === 'failed' && styles.crashed)}
                style={{ transform: `translate(${robotX}px, ${robotY}px) rotate(${run.heading * 90}deg)` }}
            >
                <circle r={12} className={styles.body} />
                <path d="M -7 -6 L 0 -15 L 7 -6 Z" className={styles.nose} />
                <circle cx={-4.5} cy={-2} r={2.2} className={styles.eye} />
                <circle cx={4.5} cy={-2} r={2.2} className={styles.eye} />
            </g>
        </svg>
    );
});

export default Board;
