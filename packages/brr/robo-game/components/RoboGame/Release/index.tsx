import { mdiLockOutline } from '@mdi/js';
import Icon from '@mdi/react';
import PermissionsPanel from '@tdev-components/PermissionsPanel';
import AccessBadge from '@tdev-components/PermissionsPanel/AccessBadge';
import { useStore } from '@tdev-hooks/useStore';
import DocumentRoot from '@tdev-models/DocumentRoot';
import { observer } from 'mobx-react-lite';
import styles from './styles.module.scss';

interface Props {
    docRoot: DocumentRoot<'robo_game'>;
}

/** Lets teachers release a locked puzzle, the same way as a `Restricted` section. */
export const ReleaseControls = observer((props: Props) => {
    const userStore = useStore('userStore');
    const { docRoot } = props;
    return (
        <div className={styles.releaseControls}>
            <PermissionsPanel documentRootId={docRoot.id} />
            <AccessBadge
                access={
                    userStore.viewedUserId
                        ? docRoot.permissionForUser(userStore.viewedUserId)
                        : docRoot.permission
                }
                defaultAccess={docRoot.rootAccess}
            />
        </div>
    );
});

export const LockedPlaceholder = () => {
    return (
        <div className={styles.placeholder}>
            <Icon path={mdiLockOutline} size={1} />
            Dieses Rätsel ist noch nicht freigeschaltet.
        </div>
    );
};
