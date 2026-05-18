import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'N64.wasm',
  tagline: 'The Best N64 Emulator on the Internet — Built for the Browser',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://n64.weshuber.com',
  baseUrl: '/',

  organizationName: 'wbaxterh',
  projectName: 'n64-wasm',

  onBrokenLinks: 'throw',

  markdown: {
    mermaid: true,
  },

  themes: ['@docusaurus/theme-mermaid'],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: '/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'N64.wasm',
      style: 'dark',
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'mainSidebar',
          position: 'left',
          label: 'Architecture',
        },
        {
          to: '/roadmap',
          label: 'Roadmap',
          position: 'left',
        },
        {
          to: '/research',
          label: 'Research',
          position: 'left',
        },
        {
          href: 'https://thetrickbook.com',
          label: 'TrickBook',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Project',
          items: [
            { label: 'Architecture', to: '/' },
            { label: 'Roadmap', to: '/roadmap' },
            { label: 'Research', to: '/research' },
          ],
        },
        {
          title: 'TrickBook Ecosystem',
          items: [
            { label: 'TrickBook App', href: 'https://thetrickbook.com' },
            { label: 'GitHub', href: 'https://github.com/wbaxterh' },
          ],
        },
      ],
      copyright: `N64.wasm — A TrickBook Project | ${new Date().getFullYear()}`,
    },
    prism: {
      theme: prismThemes.dracula,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['rust', 'toml', 'bash', 'python', 'c'],
    },
    mermaid: {
      theme: { light: 'dark', dark: 'dark' },
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
