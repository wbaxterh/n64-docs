import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  mainSidebar: [
    'intro',
    'changelog',
    {
      type: 'category',
      label: 'Architecture',
      items: [
        'architecture/overview',
        'architecture/wasm-core',
        'architecture/rendering',
        'architecture/audio',
        'architecture/threading',
      ],
    },
    {
      type: 'category',
      label: 'Research',
      items: [
        'research/index',
        'research/existing-emulators',
        'research/wasm-simd',
        'research/webgpu',
        'research/rust-wasm',
      ],
    },
    'roadmap',
    {
      type: 'category',
      label: 'Integration',
      items: [
        'integration/nextjs',
        'integration/trickbook',
      ],
    },
  ],
};

export default sidebars;
