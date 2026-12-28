// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import rehypeExternalLinks from 'rehype-external-links';

export default defineConfig({
  site: 'https://www.localinference.eu',
  redirects: {
    '/engines/halogen/': '/engines/gufo/',
    '/dictionary/software/halogen/': '/dictionary/software/gufo/',
  },
  markdown: {
    rehypePlugins: [
      [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
    ],
  },
  integrations: [
    starlight({
      title: 'LOCALinference',
      description:
        'Local AI on turnkey 64GB and 128GB+ devices. Three reference engines (Basalt, Gufo, oMLX), models, what runs, how fast and what it costs.',
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
      },
      lastUpdated: false,
      customCss: ['./src/styles/custom.css'],
      components: {
        Head: './src/components/Head.astro',
        PageTitle: './src/components/PageTitle.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        Footer: './src/components/Footer.astro',
      },
      head: [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' } },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: 'LOCALinference' } },
        { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://www.localinference.eu/og-en.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'LOCALinference — local AI on 128 GB' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://www.localinference.eu/og-en.png' } },
        {
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://navstevnost.pikapod.net/script.js',
            'data-website-id': '94da2420-aa54-4b76-a614-ca06835a2138',
          },
        },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          content: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'LOCALinference',
            url: 'https://www.localinference.eu/',
            inLanguage: 'en',
          }),
        },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          content: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Hell Solutions s.r.o.',
            url: 'https://www.localinference.eu/',
            identifier: '28697278',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Budějovická 601',
              postalCode: '140 00',
              addressLocality: 'Prague 4',
              addressCountry: 'CZ',
            },
          }),
        },
      ],
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Home', link: '/' },
            { label: 'What is local AI', link: '/getting-started/what-is-local-ai/' },
            { label: 'How it works', link: '/getting-started/how-it-works/' },
            { label: 'How we read data', link: '/getting-started/how-we-read-data/' },
            { label: 'Environment', link: '/getting-started/environment/' },
            { label: 'FAQ', link: '/getting-started/faq/' },
          ],
        },
        {
          label: 'Devices',
          items: [
            { label: 'Overview', link: '/devices/' },
            { label: 'Compare devices', link: '/devices/compare/' },
            { label: '64 GB devices', link: '/devices/64gb/' },
            { label: 'AI boxes', link: '/devices/ai-boxes/' },
            { label: 'AI laptops', link: '/devices/ai-laptops/' },
            { label: 'DGX Spark', link: '/devices/dgx-spark/' },
            { label: 'Strix Halo', link: '/devices/strix-halo/' },
            { label: 'Gorgon Halo 192 GB', link: '/devices/gorgon-halo/' },
            { label: 'RTX Spark mini', link: '/devices/rtx-spark-mini/' },
            { label: 'RTX Spark notebook', link: '/devices/rtx-spark-notebook/' },
            { label: 'Mac Studio', link: '/devices/mac-studio/' },
            { label: 'MacBook Pro', link: '/devices/macbook-pro/' },
            { label: 'Mac Studio 64 GB', link: '/devices/mac-studio-64/' },
            { label: 'MacBook Pro 64 GB', link: '/devices/macbook-pro-64/' },
            { label: 'RTX Spark mini 64 GB', link: '/devices/rtx-spark-mini-64/' },
            { label: 'RTX Spark notebook 64 GB', link: '/devices/rtx-spark-notebook-64/' },
            { label: 'GMKtec EVO-X2 64 GB', link: '/devices/strix-halo-64/' },
            { label: 'OEM configurations', link: '/devices/configurations/' },
          ],
        },
        {
          label: 'Engines',
          items: [
            { label: 'Overview', link: '/engines/' },
            { label: 'Basalt (NVIDIA)', link: '/engines/basalt/' },
            { label: 'Gufo (AMD)', link: '/engines/gufo/' },
            { label: 'oMLX (Mac)', link: '/engines/omlx/' },
          ],
        },
        {
          label: 'Models',
          items: [
            { label: 'Qwen3.8 Flash Next', link: '/models/qwen3-8-flash-next/' },
            { label: 'Qwen4-35B-A3B', link: '/models/qwen4-35b-a3b/' },
            { label: 'Qwen3.8-27B', link: '/models/qwen3-8-27b/' },
            { label: 'Gemma 4 26B A4B', link: '/models/gemma-4-26b-a4b/' },
            { label: 'Mistral 5 Nano', link: '/models/mistral-5-nano/' },
            { label: 'Muse Glimmer 1.5 30B', link: '/models/muse-glimmer-1-5-30b/' },
            { label: 'Inkling 2 Mini', link: '/models/inkling-2-mini/' },
            { label: 'Qwen3.8 abliterated', link: '/models/qwen3-8-flash-next-abliterated/' },
            { label: 'Why MoE', link: '/models/why-moe/' },
          ],
        },
        {
          label: 'Generation',
          items: [
            { label: 'Overview', link: '/generation/' },
            { label: 'Images', link: '/generation/images/' },
            { label: 'Image editing', link: '/generation/image-editing/' },
            { label: 'Video', link: '/generation/video/' },
            { label: 'Video editing', link: '/generation/video-editing/' },
            { label: 'Image to video', link: '/generation/image-to-video/' },
            { label: 'Audio', link: '/generation/audio/' },
            { label: 'Translation', link: '/generation/translation/' },
            { label: '3D', link: '/generation/3d/' },
            { label: 'Game assets', link: '/generation/game-assets/' },
            { label: 'Licensing', link: '/generation/licensing/' },
            {
              label: 'Recipes',
              items: [
                { label: 'Overview', link: '/generation/recipes/' },
                { label: 'Windows', link: '/generation/recipes/windows/' },
                { label: 'macOS', link: '/generation/recipes/macos/' },
                { label: 'DGX OS', link: '/generation/recipes/dgx-os/' },
                { label: 'Linux', link: '/generation/recipes/linux/' },
              ],
            },
          ],
        },
        {
          label: 'Guides',
          items: [
            { label: 'Overview', link: '/guides/' },
            { label: 'DGX Spark', link: '/guides/dgx-spark/' },
            { label: 'Strix Halo', link: '/guides/strix-halo/' },
            { label: 'RTX Spark', link: '/guides/rtx-spark/' },
            { label: 'Mac', link: '/guides/mac/' },
          ],
        },
        {
          label: 'Choosing',
          items: [
            { label: 'Budget', link: '/choosing/budget/' },
            { label: 'Desktop or laptop', link: '/choosing/desktop-vs-laptop/' },
            { label: 'How many users', link: '/choosing/how-many-users/' },
            { label: 'Safe choice', link: '/choosing/safe-choice/' },
          ],
        },
        {
          label: 'Dictionary',
          items: [{ label: 'Overview', link: '/dictionary/' }],
        },
        {
          label: 'Topics',
          items: [
            { label: 'Overview', link: '/topics/' },
            {
              label: 'Agents and automation',
              items: [
                { label: 'Overview', link: '/topics/agents/' },
                { label: 'Where to run agents', link: '/topics/agents/where-to-run-agents/' },
                { label: 'Function calling', link: '/topics/agents/function-calling/' },
                { label: 'MCP in practice', link: '/topics/agents/mcp/' },
                { label: 'Coding agents', link: '/topics/agents/coding-agents/' },
                { label: 'Office automation', link: '/topics/agents/office-automation/' },
                { label: 'Agent security', link: '/topics/agents/agent-security/' },
                {
                  label: 'Tools',
                  items: [
                    { label: 'pi', link: '/topics/agents/tools/pi/' },
                    { label: 'omp', link: '/topics/agents/tools/omp/' },
                    { label: 'OpenCode and OpenChamber', link: '/topics/agents/tools/opencode-and-openchamber/' },
                    { label: 'MausBot', link: '/topics/agents/tools/mausbot/' },
                    { label: 'OpenClaw', link: '/topics/agents/tools/openclaw/' },
                    { label: 'Hermes', link: '/topics/agents/tools/hermes/' },
                    { label: 'Hermes Desktop', link: '/topics/agents/tools/hermes-desktop/' },
                    { label: 'LM Studio', link: '/topics/agents/tools/lm-studio/' },
                    { label: 'Herdr', link: '/topics/agents/tools/herdr/' },
                  ],
                },
              ],
            },
            {
              label: 'Abliteration',
              items: [
                { label: 'Overview', link: '/topics/abliteration/' },
                { label: 'Refusals', link: '/topics/abliteration/refusals/' },
                { label: 'How abliteration works', link: '/topics/abliteration/how-abliteration-works/' },
                { label: 'Running on 128 GB', link: '/topics/abliteration/running-on-128gb/' },
                { label: 'Risks and law', link: '/topics/abliteration/risks-and-law/' },
                { label: 'Who makes them', link: '/topics/abliteration/who-makes-them/' },
              ],
            },
            {
              label: 'Czech and documents',
              items: [
                { label: 'Overview', link: '/topics/czech-and-documents/' },
                { label: 'Czech language', link: '/topics/czech-and-documents/czech-language/' },
                { label: 'Document summaries', link: '/topics/czech-and-documents/document-summaries/' },
                { label: 'Data extraction', link: '/topics/czech-and-documents/data-extraction/' },
                { label: 'Translation and proofreading', link: '/topics/czech-and-documents/translation-and-proofreading/' },
                { label: 'Quality evaluation', link: '/topics/czech-and-documents/quality-evaluation/' },
              ],
            },
            {
              label: 'RAG and documents',
              items: [
                { label: 'Overview', link: '/topics/rag/' },
                { label: 'PDF and scans', link: '/topics/rag/pdf-and-scans/' },
                { label: 'Chunking', link: '/topics/rag/chunking/' },
                { label: 'Embeddings in practice', link: '/topics/rag/embeddings-in-practice/' },
                { label: 'Citations and evaluation', link: '/topics/rag/citations-and-evaluation/' },
                { label: 'Permissions and security', link: '/topics/rag/permissions-and-security/' },
              ],
            },
            {
              label: 'Operations and security',
              items: [
                { label: 'Overview', link: '/topics/operations/' },
                { label: 'API server', link: '/topics/operations/api-server/' },
                { label: 'Monitoring', link: '/topics/operations/monitoring/' },
                { label: 'Updates and rollback', link: '/topics/operations/updates/' },
                { label: 'Security', link: '/topics/operations/security/' },
                { label: 'GDPR and the AI Act', link: '/topics/operations/gdpr-and-ai-act/' },
                { label: 'Troubleshooting', link: '/topics/operations/troubleshooting/' },
                { label: 'Agent sandbox', link: '/topics/operations/agent-sandbox/' },
              ],
            },
            {
              label: 'Practice by profession',
              items: [
                { label: 'Overview', link: '/topics/practice/' },
                { label: 'Law', link: '/topics/practice/law/' },
                { label: 'Accounting', link: '/topics/practice/accounting/' },
                { label: 'Manufacturing', link: '/topics/practice/manufacturing/' },
                { label: 'Developers', link: '/topics/practice/developers/' },
              ],
            },
            {
              label: 'Context and hardware',
              items: [
                { label: 'Context engineering', link: '/topics/context-engineering/' },
                { label: 'Quantization in practice', link: '/topics/quantization-in-practice/' },
                { label: 'Electricity, noise and heat', link: '/topics/electricity-noise-heat/' },
              ],
            },
            {
              label: 'Running agents',
              items: [
                { label: 'Agent memory', link: '/topics/agent-memory/' },
                { label: 'Tool design', link: '/topics/tool-design/' },
                { label: 'Model routing', link: '/topics/model-routing/' },
                { label: 'Observability', link: '/topics/observability/' },
                { label: 'Backups and recovery', link: '/topics/backups-and-recovery/' },
              ],
            },
            {
              label: 'Dropcord',
              items: [
                { label: 'Overview', link: '/topics/dropcord/' },
                { label: 'How it works', link: '/topics/dropcord/how-it-works/' },
                { label: 'Security', link: '/topics/dropcord/security/' },
                { label: 'Coding agents', link: '/topics/dropcord/coding-agents/' },
                { label: 'Team', link: '/topics/dropcord/team/' },
                { label: 'Compare', link: '/topics/dropcord/compare/' },
              ],
            },
          ],
        },
        {
          label: 'Speed',
          items: [
            { label: 'Roofline', link: '/speed/roofline/' },
            { label: 'Calculator', link: '/speed/calculator/' },
          ],
        },
        {
          label: 'Sources',
          items: [
            { label: 'Sources', link: '/sources/sources/' },
            { label: 'Measurements', link: '/sources/measurements/' },
            { label: 'What we do not know', link: '/sources/what-we-dont-know/' },
            { label: 'Changelog', link: '/sources/changelog/' },
          ],
        },
        {
          label: 'About',
          items: [
            { label: 'About', link: '/about/' },
            { label: 'Methodology', link: '/about/methodology/' },
            { label: 'How we write', link: '/about/how-we-write/' },
            { label: 'Legal', link: '/about/legal/' },
          ],
        },
        {
          label: 'Data',
          items: [
            { label: 'Overview', link: '/data/' },
            { label: 'Qwen3.8 on Strix Halo', link: '/data/qwen3-8-flash-next-strix-halo/' },
          ],
        },
      ],
    }),
  ],
});
