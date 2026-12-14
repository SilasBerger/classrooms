import { mdiLockOutline } from '@mdi/js';
import Icon from '@mdi/react';
import styles from './styles.module.scss';

const LockedPlaceholder = () => {
    return (
        <div className={styles.placeholder}>
            <Icon path={mdiLockOutline} size={1} />
            Dieses Rätsel ist noch nicht freigeschaltet.
        </div>
    );
};

export default LockedPlaceholder;
