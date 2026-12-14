// This file is never changed by teaching-dev.
// Use it to override or extend your app configuration.

import { SiteConfigProvider } from '@tdev/siteConfig/siteConfig';
import type { PluginOptions as PyodidePluginOptions } from '@tdev/pyodide-code/plugin';
import path from 'node:path';
import { DevDocsNavbarItem } from './navbarItems';
import {
    accountSwitcher,
    loginProfileButton,
    personalSpaceOverlay,
    requestTarget,
    taskStateOverview
} from './src/siteConfig/navbarItems';
import { PluginConfig } from '@docusaurus/types';
import { VersionOptions } from '@docusaurus/plugin-content-docs';
import versions from './versions.json' with { type: 'json' };
import type { Pluggable } from 'unified';
import enumerateAnswersPlugin from './src/plugins/remark-enumerate-components/plugin';
import {
    enumerateAnswersPluginConfig,
    enumerateAnswersPluginOptions,
    PageIndexPluginDefaultOptions,
    pageIndexPluginConfig,
    recommendedRemarkPlugins
} from './src/siteConfig/markdownPluginConfigs';
import pageIndexPlugin from '@tdev/page-index/remark-plugin';

const SCAVENGER_API_BASE_URL = process.env.SCAVENGER_API_BASE_URL;
const DIRECTUS_URL = process.env.DIRECTUS_URL;

const GIT_COMMIT_SHA = process.env.GITHUB_SHA || Math.random().toString(36).substring(7);

const ADMONITION_CONFIG = {
    admonitions: {
        keywords: ['aufgabe', 'insight', 'key', 'definition', 'tip', 'info', 'note', 'rule', 'convention'],
        extendDefaults: true
    }
};

export const brythonCodePluginConfig: PluginConfig = [
    require.resolve('@tdev/brython-code/plugin'),
    {
        brythonSrc: 'https://cdn.jsdelivr.net/npm/brython@3.13.2/brython.min.js',
        brythonStdlibSrc: 'https://cdn.jsdelivr.net/npm/brython@3.13.2/brython_stdlib.js',
        libDir: '/bry-libs/'
    }
];

// Make SelfCheckTaskState (@brr/self-check) show up in the task state overview.
const enumerateAnswersWithSelfCheckPluginConfig = [
    enumerateAnswersPlugin,
    {
        componentsToEnumerate: [...enumerateAnswersPluginOptions.componentsToEnumerate, 'SelfCheckTaskState']
    }
] satisfies Pluggable;

// Index the SelfCheck task state (id lives in <SelfCheck taskStateId="…">) and RoboGame puzzles,
// so they show up in the page's task list and the sidebar progress.
const pageIndexWithExtraComponentsPluginConfig = [
    pageIndexPlugin,
    {
        ...PageIndexPluginDefaultOptions,
        components: [
            ...PageIndexPluginDefaultOptions.components,
            { name: 'SelfCheck', attributeName: 'taskStateId', docTypeExtractor: () => 'task_state' },
            { name: 'RoboGame', docTypeExtractor: () => 'robo_game' }
        ]
    }
] satisfies Pluggable;

const remarkPlugins = recommendedRemarkPlugins.map((plugin) => {
    if (plugin === enumerateAnswersPluginConfig) {
        return enumerateAnswersWithSelfCheckPluginConfig;
    }
    if (plugin === pageIndexPluginConfig) {
        return pageIndexWithExtraComponentsPluginConfig;
    }
    return plugin;
});

const VERSIONS: { [version: string]: VersionOptions } = {
    current: {
        label: 'Material',
        banner: 'none'
    }
};
if (!process.env.DOCS_ONLY) {
    versions.forEach((version) => {
        VERSIONS[version] = {
            label: version,
            banner: 'none',
            badge: false
        };
    });
}

const getSiteConfig: SiteConfigProvider = () => {
    return {
        title: 'classrooms.app',
        tagline: 'Classrooms',
        url: 'https://classrooms.app',
        siteStyles: ['website/css/custom.scss'],
        navbarItems: [
            taskStateOverview,
            DevDocsNavbarItem,
            accountSwitcher,
            requestTarget,
            personalSpaceOverlay,
            loginProfileButton
        ].filter((item) => !!item),
        footer: {
            style: 'dark',
            links: [
                {
                    title: 'Tools',
                    items: [
                        {
                            label: 'Thonny',
                            to: 'https://thonny.org/'
                        },
                        {
                            label: 'VS Code',
                            to: 'https://code.visualstudio.com/'
                        },
                        {
                            label: 'Python',
                            to: 'https://www.python.org/'
                        }
                    ]
                },
                {
                    title: 'Meine Schule',
                    items: [
                        {
                            label: 'Passwort zurücksetzen',
                            to: 'https://password.edubern.ch/'
                        },
                        {
                            label: 'GBSL',
                            to: 'https://gbsl.ch'
                        },
                        {
                            label: 'Intranet',
                            to: 'https://erzbe.sharepoint.com/sites/GYMB/gbs'
                        },
                        {
                            label: 'Stundenplan',
                            to: 'https://gym-biel-bienne.webuntis.com/WebUntis/#/basic/timetablePublic'
                        },
                        {
                            label: '🧑🏽‍💻 Anleitungen BYOD / ICT',
                            to: 'https://ict.gbsl.website/'
                        },
                        {
                            label: '⛑️ IT-Support',
                            to: 'https://ict.gbsl.website/support'
                        },
                        {
                            label: "🍜 Was gibt's heute in der Mensa?",
                            to: 'https://clients.scolarest.ch/gymbiel/de/Mensa'
                        }
                    ]
                }
            ],
            copyright: `<a class="footer__link-item" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de">
                          <img src="/img/by-nc-sa.eu.svg" alt="CC-BY-NC-SA">© ${new Date().getFullYear()} Silas Berger</a> | Ausnahmen sind gekennzeichnet.<br/>
                          <a class="badge badge--primary" href="https://github.com/SilasBerger/teaching-website/commits/${GIT_COMMIT_SHA}">
                            ᚶ ${GIT_COMMIT_SHA.substring(0, 7)}</a>`
        },
        onBrokenLinks: 'warn',
        remarkPlugins: remarkPlugins,
        personalSpaceDocRootId: 'f00a2e3e-c7f9-4dbe-ad02-6546daf72477',
        themeConfig: {
            algolia: {
                appId: 'Q2EWIP1F49',
                apiKey: '8f75046084437d3265e53a6b78c7c2e0',
                indexName: 'classrooms.app',
                searchPagePath: 'search'
            }
        },
        scripts: [
            {
                src: 'https://umami.gbsl.website/tell-me.js',
                ['data-website-id']: process.env.UMAMI_ID,
                ['data-domains']: 'classrooms.app',
                async: true,
                defer: true
            }
        ],
        gitHub: {
            orgName: 'SilasBerger',
            projectName: 'classrooms'
        },
        tdevConfig: {
            taskStateOverview: {
                hideTeachers: true
            },
            excalidraw: {
                excalidoc: true
            }
        },
        transformers: {
            customFields: (current: Record<string, unknown> | undefined) => ({
                ...(current || {}),
                SCAVENGER_API_BASE_URL,
                DIRECTUS_URL
            })
        },
        plugins: [
            brythonCodePluginConfig,
            [
                require.resolve('@tdev/pyodide-code/plugin'),
                {
                    extensions: [
                        path.join(__dirname, 'website/pyodide/clock'),
                        path.join(__dirname, 'website/pyodide/grid')
                    ]
                } satisfies PyodidePluginOptions
            ]
        ],
        docs: {
            ...ADMONITION_CONFIG,
            versions: VERSIONS,
            lastVersion: 'current',
            routeBasePath: '/',
            exclude: process.env.NODE_ENV === 'production' ? ['tdev/**'] : [],
            showLastUpdateTime: true,
            includeCurrentVersion: true,
            sidebarCollapsible: true
        },
        pages: ADMONITION_CONFIG,
        apiDocumentProviders: [
            require.resolve('@tdev/netpbm-graphic/register'),
            require.resolve('@tdev/text-message/register'),
            require.resolve('@tdev/pyodide-code/register'),
            require.resolve('@tdev/brython-code/register'),
            require.resolve('@tdev/page-read-check/register'),
            require.resolve('@brr/robo-game/register')
        ]
    };
};

export default getSiteConfig;
