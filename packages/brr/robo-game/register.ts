import { rootStore } from '@tdev-stores/rootStore';
import { ModelMeta } from './models/ModelMeta';
import { createModel } from './models/RoboGame';

const register = () => {
    rootStore.documentStore.registerDocumentType({
        type: 'robo_game',
        factory: createModel,
        defaultMeta: new ModelMeta({}),
        taskable: true
    });
};

register();
