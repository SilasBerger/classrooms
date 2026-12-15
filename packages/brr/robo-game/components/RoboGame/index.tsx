import useIsBrowser from '@docusaurus/useIsBrowser';
import { mdiFlashTriangle } from '@mdi/js';
import Icon from '@mdi/react';
import { Access } from '@tdev-api/document';
import Loader from '@tdev-components/Loader';
import { useFirstMainDocument } from '@tdev-hooks/useFirstMainDocument';
import { useScrollTo } from '@tdev-hooks/useScrollTo';
import { useStore } from '@tdev-hooks/useStore';
import DocumentRoot from '@tdev-models/DocumentRoot';
import { NoneAccess } from '@tdev-models/helpers/accessPolicy';
import clsx from 'clsx';
import { observer } from 'mobx-react-lite';
import React from 'react';
import { MetaInit, ModelMeta } from '../../models/ModelMeta';
import Board from './Board';
import CommandPalette from './CommandPalette';
import Controls from './Controls';
import LockedPlaceholder from './LockedPlaceholder';
import ProgramEditor from './ProgramEditor';
import ReleaseControls from './ReleaseControls';
import SolveState from './SolveState';
import styles from './styles.module.scss';
import TutorialHint from './TutorialHint';

interface Props extends Partial<MetaInit> {
    id: string;
    level: string;
    title?: string;
}

const RoboGame = observer((props: Props) => {
    const meta = React.useMemo(() => new ModelMeta(props), [props.id]);
    // Puzzles stay hidden from students until a teacher grants access in the permissions panel.
    // Only applies when the document root is created, i.e. on the first visit by anyone.
    const access = React.useMemo(() => ({ access: Access.None_DocumentRoot }), []);
    const doc = useFirstMainDocument(props.id, meta, true, access);
    const isBrowser = useIsBrowser();
    const userStore = useStore('userStore');
    const documentRootStore = useStore('documentRootStore');
    const documentStore = useStore('documentStore');
    const docRoot = documentRootStore.find<'robo_game'>(props.id);
    const isElevated = !!userStore.current?.hasElevatedAccess;
    const [ref, animate] = useScrollTo(doc);
    const pageStore = useStore('pageStore');

    React.useEffect(() => {
        if (doc?.root && pageStore.current && !doc.root.isDummy) {
            pageStore.current.assertDocumentRoot(doc);
        }
    }, [doc, pageStore.current]);

    React.useEffect(() => {
        return () => doc?.resetRun();
    }, [doc]);

    // The page index preloads the roots of all pages without the components' props, so they carry
    // the default meta (an empty level). Can be removed once `useDocumentRoot` handles this upstream.
    React.useLayoutEffect(() => {
        if (!docRoot || docRoot.meta !== documentStore.defaultMetaOf('robo_game')) {
            return;
        }
        documentRootStore.addDocumentRoot(
            new DocumentRoot(
                { id: docRoot.id, access: docRoot.rootAccess, sharedAccess: docRoot.sharedAccess },
                meta,
                documentRootStore
            )
        );
    }, [docRoot, meta]);

    if (meta.levelErrors.length > 0) {
        return (
            <div className="alert alert--danger">
                <b>Fehler im Level</b>
                <ul>
                    {meta.levelErrors.map((error, idx) => (
                        <li key={idx}>{error}</li>
                    ))}
                </ul>
            </div>
        );
    }
    if (!isElevated) {
        // Signed-out visitors cannot be granted access, so they always see the placeholder.
        if (!isBrowser || !userStore.current) {
            return <LockedPlaceholder />;
        }
        if (!docRoot || docRoot.isDummy) {
            return <Loader />;
        }
        if (NoneAccess.has(docRoot.permission)) {
            return <LockedPlaceholder />;
        }
    }

    const hasSeveralBoards = doc.runs.length > 1;
    const tutorialStep = meta.showTutorial ? doc.tutorialStep : null;

    return (
        <div className={clsx(styles.roboGame, animate && styles.animate)} ref={ref}>
            {tutorialStep && <TutorialHint step={tutorialStep} />}
            <div className={styles.boardFrame}>
                <div className={styles.status}>
                    {props.title && <span className={styles.title}>{props.title}</span>}
                    <SolveState doc={doc} />
                    {doc.isDummy && (
                        <Icon
                            path={mdiFlashTriangle}
                            size={0.7}
                            color="var(--ifm-color-warning)"
                            title="Wird nicht gespeichert."
                        />
                    )}
                </div>
                {isElevated && docRoot && !docRoot.isDummy && <ReleaseControls docRoot={docRoot} />}
                <div className={styles.boards}>
                    {doc.runs.map((run, idx) => (
                        <div key={idx} className={styles.board}>
                            {hasSeveralBoards && (
                                <span className={styles.boardLabel}>Spielfeld {idx + 1}</span>
                            )}
                            <Board run={run} />
                        </div>
                    ))}
                </div>
                {doc.isRunFinished && (
                    <div className={clsx(styles.message, styles[doc.runStatus])}>{doc.runMessage}</div>
                )}
            </div>
            <div className={styles.programHeader}>
                <span className={styles.heading}>Programm</span>
                <Controls doc={doc} highlightPlay={tutorialStep === 'start'} />
            </div>
            <ProgramEditor doc={doc} highlightFirstSlot={tutorialStep === 'selectSlot'} />
            <CommandPalette doc={doc} highlight={tutorialStep === 'chooseCommand'} />
        </div>
    );
});

export default RoboGame;
