// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import rehypeExternalLinks from 'rehype-external-links';
import { unified } from '@astrojs/markdown-remark';

// Umami jen v produkčním buildu, aby se vývoj nepočítal do návštěvnosti.
const umami =
  process.env.NODE_ENV === 'production'
    ? [
        {
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://navstevnost.pikapod.net/script.js',
            'data-website-id': '0f31f779-c9bd-4e31-9745-19b8b425be0b',
          },
        },
      ]
    : [];

/**
 * Affiliate odkazy (Alza) označí rel="sponsored". Bez toho by web
 * vydával placený odkaz za redakční. Affiliate je jen odkaz s affiliate
 * parametrem (`idp`), ne každý odkaz na alza.cz: produktové stránky
 * v seznamu zdrojů affiliate nejsou.
 */
function rehypeAffiliate() {
  const AFFILIATE = ['alza.cz'];
  const AFFILIATE_PARAM = 'idp';

  return (tree) => {
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'a') {
        const href = node.properties?.href;
        if (typeof href === 'string') {
          try {
            const url = new URL(href);
            const host = url.hostname.toLowerCase();
            const jeAffiliate =
              AFFILIATE.some((d) => host === d || host.endsWith(`.${d}`)) &&
              url.searchParams.has(AFFILIATE_PARAM);
            if (jeAffiliate) {
              const stavajici = Array.isArray(node.properties.rel)
                ? node.properties.rel
                : String(node.properties.rel ?? '').split(/[\s,]+/);
              const rel = new Set(stavajici.filter(Boolean));
              rel.add('sponsored');
              rel.add('noopener');
              rel.add('noreferrer');
              node.properties.rel = [...rel];
            }
          } catch {
            // relativní odkaz
          }
        }
      }
      (node.children ?? []).forEach(walk);
    };
    walk(tree);
  };
}

/**
 * Slovník: první výskyt pojmu na stránce se automaticky prolinkuje.
 * Drží to princip wikipedie — každý pojem je dostupný z místa, kde
 * se poprvé objeví, a články se propojují navzájem.
 */
function rehypeSlovnik() {
  const TERMS = [
    { re: /\bBasalt\b/g, url: '/slovnik/software/basalt/', slug: 'software/basalt' },
    { re: /\bGufo\b/g, url: '/slovnik/software/gufo/', slug: 'software/gufo' },
    { re: /\boMLX\b/g, url: '/slovnik/software/omlx/', slug: 'software/omlx' },
    { re: /\bCUDA\b/g, url: '/slovnik/software/cuda/', slug: 'software/cuda' },
    { re: /\bROCm\b/g, url: '/slovnik/software/rocm/', slug: 'software/rocm' },
    { re: /\bvLLM\b/g, url: '/slovnik/software/vllm/', slug: 'software/vllm' },
    { re: /llama\.cpp/g, url: '/slovnik/software/llamacpp/', slug: 'software/llamacpp' },
    { re: /\bGGUF\b/g, url: '/slovnik/software/gguf/', slug: 'software/gguf' },
    { re: /Hugging Face/g, url: '/slovnik/software/huggingface/', slug: 'software/huggingface' },
    { re: /Windows 11/g, url: '/temata/lokalni-ai-na-windows-11/', slug: 'lokalni-ai-na-windows-11' },
    { re: /\bAI box\w*/gi, url: '/zarizeni/ai-boxy/', slug: 'ai-boxy' },
    { re: /\bAI notebook\w*/gi, url: '/zarizeni/ai-notebooky/', slug: 'ai-notebooky' },
    { re: /\bVulkan\b/g, url: '/slovnik/software/vulkan/', slug: 'software/vulkan' },
    { re: /\bWSL2\b/g, url: '/slovnik/software/wsl2/', slug: 'software/wsl2' },
    { re: /\bRAG\b/g, url: '/slovnik/software/rag/', slug: 'software/rag' },
    { re: /\bvision\b/gi, url: '/slovnik/software/vision/', slug: 'software/vision' },
    { re: /\bagentn\u00ed\w*/gi, url: '/slovnik/software/agentni-ulohy/', slug: 'software/agentni-ulohy' },
    { re: /\bkvantizac\w*/gi, url: '/slovnik/software/kvantizace/', slug: 'software/kvantizace' },
    { re: /\bTTFT\b/g, url: '/slovnik/vykon/ttft/', slug: 'vykon/ttft' },
    { re: /\bprefill\w*/gi, url: '/slovnik/vykon/prefill/', slug: 'vykon/prefill' },
    { re: /\bsouběžnost\w*/gi, url: '/slovnik/vykon/soubeznost/', slug: 'vykon/soubeznost' },
    { re: /\bparalelizac\w*/gi, url: '/slovnik/vykon/paralelizace/', slug: 'vykon/paralelizace' },
    { re: /\btok\/s\b/gi, url: '/slovnik/vykon/tok-s/', slug: 'vykon/tok-s' },
    { re: /\bKV cache\b/gi, url: '/slovnik/pamet/kv-cache/', slug: 'pamet/kv-cache' },
    { re: /\bpower limit\w*/gi, url: '/slovnik/provoz/power-limit/', slug: 'provoz/power-limit' },
    { re: /\bthrottling\w*/gi, url: '/slovnik/provoz/throttling/', slug: 'provoz/throttling' },
    { re: /\bMoE\b/g, url: '/modely/proc-moe/', slug: 'proc-moe' },
    { re: /\broofline\b/gi, url: '/rychlost/roofline/', slug: 'rychlost/roofline' },
    { re: /\bdecode\b/gi, url: '/slovnik/vykon/decode/', slug: 'vykon/decode' },
    { re: /\bTFLOPS\b/g, url: '/slovnik/vykon/tflops/', slug: 'vykon/tflops' },
    { re: /\bpropustnost pam\u011bti\b/gi, url: '/slovnik/vykon/propustnost-pameti/', slug: 'vykon/propustnost-pameti' },
    { re: /\bunified memory\b/gi, url: '/slovnik/pamet/unified-memory/', slug: 'pamet/unified-memory' },
    { re: /\bkontext\w*/gi, url: '/slovnik/pamet/kontext/', slug: 'pamet/kontext' },
    { re: /\bMTP\b/g, url: '/slovnik/software/mtp/', slug: 'software/mtp' },
    { re: /\bNVFP4\b/g, url: '/slovnik/software/nvfp4/', slug: 'software/nvfp4' },
    { re: /\bOllama\b/g, url: '/slovnik/software/ollama/', slug: 'software/ollama' },
    { re: /\bdifuz\w*/gi, url: '/slovnik/software/difuze/', slug: 'software/difuze' },
    { re: /\bLoRA\b/g, url: '/slovnik/software/lora/', slug: 'software/lora' },
    { re: /\bPBR\b/g, url: '/slovnik/software/pbr/', slug: 'software/pbr' },
    { re: /\bTTS\b/g, url: '/slovnik/software/tts/', slug: 'software/tts' },
    { re: /\binpainting\w*/gi, url: '/slovnik/software/inpainting/', slug: 'software/inpainting' },
    { re: /\bupscal\w*/gi, url: '/slovnik/software/upscaling/', slug: 'software/upscaling' },
    { re: /\bVRAM\b/g, url: '/slovnik/pamet/vram/', slug: 'pamet/vram' },
    { re: /\bSTT\b/g, url: '/slovnik/software/stt/', slug: 'software/stt' },
    { re: /\bMCP\b/g, url: '/slovnik/software/mcp/', slug: 'software/mcp' },
    { re: /\b(?:function|tool) calling\b/gi, url: '/slovnik/software/function-calling/', slug: 'software/function-calling' },
    { re: /\bembedding\w*/gi, url: '/slovnik/software/embeddingy/', slug: 'software/embeddingy' },
    { re: /\bvektorov\w*\s+datab\w*/gi, url: '/slovnik/software/vektorova-databaze/', slug: 'software/vektorova-databaze' },
    { re: /\bprompt injection\b/gi, url: '/slovnik/provoz/prompt-injection/', slug: 'provoz/prompt-injection' },
    { re: /\bstructured output\b/gi, url: '/slovnik/software/structured-output/', slug: 'software/structured-output' },
    { re: /\bstrukturovan\w* výstup\w*/gi, url: '/slovnik/software/structured-output/', slug: 'software/structured-output' },
    { re: /\breranker\w*/gi, url: '/slovnik/software/reranker/', slug: 'software/reranker' },
    { re: /\bOCR\b/g, url: '/slovnik/software/ocr/', slug: 'software/ocr' },
    { re: /\bprefix cach\w*/gi, url: '/slovnik/pamet/prefix-caching/', slug: 'pamet/prefix-caching' },
    { re: /\bPagedAttention\b/g, url: '/slovnik/pamet/paged-attention/', slug: 'pamet/paged-attention' },
    { re: /\bRoPE\b/g, url: '/slovnik/pamet/rope-yarn/', slug: 'pamet/rope-yarn' },
    { re: /\bYaRN\b/g, url: '/slovnik/pamet/rope-yarn/', slug: 'pamet/rope-yarn' },
    { re: /\bMLX\b/g, url: '/slovnik/software/mlx/', slug: 'software/mlx' },
    { re: /\bbatch size\b/gi, url: '/slovnik/vykon/batch-size/', slug: 'vykon/batch-size' },
    { re: /\breasoning\b/gi, url: '/slovnik/software/reasoning/', slug: 'software/reasoning' },
    { re: /\bcontext rot\b/gi, url: '/slovnik/pamet/context-rot/', slug: 'pamet/context-rot' },
    { re: /\bchat template\b/gi, url: '/slovnik/software/chat-template/', slug: 'software/chat-template' },
    { re: /\bteplota vzorkov\w*/gi, url: '/slovnik/software/teplota-vzorkovani/', slug: 'software/teplota-vzorkovani' },
    { re: /\bflash attention\b/gi, url: '/slovnik/software/flash-attention/', slug: 'software/flash-attention' },
    { re: /\bGTT\b/g, url: '/slovnik/pamet/gtt/', slug: 'pamet/gtt' },
    { re: /\boffload\w*/gi, url: '/slovnik/pamet/offload/', slug: 'pamet/offload' },
    { re: /\babliterac\w*/gi, url: '/slovnik/software/abliterace/', slug: 'software/abliterace' },
    { re: /\babliterovan\w*/gi, url: '/slovnik/software/abliterace/', slug: 'software/abliterace' },
    { re: /\bn-gramov\w* tabulk\w*/gi, url: '/slovnik/pamet/ngram-embeddings/', slug: 'pamet/ngram-embeddings' },
    { re: /\bPLE\b/g, url: '/slovnik/pamet/ngram-embeddings/', slug: 'pamet/ngram-embeddings' },
    { re: /\bagentní harness\b/gi, url: '/slovnik/software/agent-harness/', slug: 'software/agent-harness' },
    { re: /\borchestrace agentů\b/gi, url: '/slovnik/software/orchestrace-agentu/', slug: 'software/orchestrace-agentu' },
    { re: /\bAI workspace\b/gi, url: '/slovnik/software/ai-workspace/', slug: 'software/ai-workspace' },
  ];

  const SKIP_PARENTS = new Set(['a', 'code', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
  const MAX_LINKS = 10;

  return (tree, file) => {
    const cesta = String(file?.path ?? '').replaceAll('\\', '/');
    const pouzite = new Set();
    let pocet = 0;

    // Co je na stránce odkazované ručně, nech být.
    const posbirat = (node) => {
      if (node.type === 'element' && node.tagName === 'a') {
        const href = node.properties?.href;
        if (typeof href === 'string' && href.startsWith('/slovnik/')) {
          pouzite.add(href);
        }
      }
      (node.children ?? []).forEach(posbirat);
    };
    posbirat(tree);

    const projdi = (parent) => {
      if (!parent.children) return;
      for (let i = 0; i < parent.children.length; i++) {
        const node = parent.children[i];

        if (node.type === 'element') {
          if (SKIP_PARENTS.has(node.tagName)) continue;
          projdi(node);
          continue;
        }

        if (node.type !== 'text' || pocet >= MAX_LINKS) continue;

        for (const term of TERMS) {
          if (pouzite.has(term.url)) continue;
          if (cesta.includes(term.slug)) continue;

          term.re.lastIndex = 0;
          const m = term.re.exec(node.value);
          if (!m) continue;

          const before = node.value.slice(0, m.index);
          const after = node.value.slice(m.index + m[0].length);

          const link = {
            type: 'element',
            tagName: 'a',
            properties: { href: term.url },
            children: [{ type: 'text', value: m[0] }],
          };

          const nahrada = [];
          if (before) nahrada.push({ type: 'text', value: before });
          nahrada.push(link);
          if (after) nahrada.push({ type: 'text', value: after });

          parent.children.splice(i, 1, ...nahrada);

          pouzite.add(term.url);
          pocet++;

          // přeskočit nově vložený odkaz a pokračovat za ním
          i += nahrada.length - 1;
          break;
        }
      }
    };

    projdi(tree);
  };
}

export default defineConfig({
  site: 'https://www.localinference.cz',
  redirects: {
    '/zarizeni/dgx-spark-oem/': '/zarizeni/dgx-spark/',
    '/zarizeni/strix-halo-oem/': '/zarizeni/strix-halo/',
    '/zarizeni/rtx-spark-notebook-oem/': '/zarizeni/rtx-spark-notebook/',
    // Staré slugy modelů: Google je ještě zná a hlásí 404.
    '/modely/qwen3-6-35b-a3b/': '/modely/qwen4-35b-a3b/',
    '/modely/srovnani/': '/zarizeni/srovnani/',
    '/zaciname/slovnik/': '/slovnik/',
    // Index konfigurací nemá vlastní stránku; Google ho zná jako 404.
    '/zarizeni/konfigurace/': '/zarizeni/srovnani/',
    // Staré slugy: Halogen byl nahrazen Gufem (27. 12. 2026).
    '/enginy/halogen/': '/enginy/gufo/',
    '/slovnik/software/halogen/': '/slovnik/software/gufo/',
  },
  markdown: {
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeAffiliate,
        rehypeSlovnik,
      ],
    }),
  },
  integrations: [
    starlight({
      title: 'LOCALinference',
      description:
        'Lokální AI na hotových 64GB a 128GB zařízeních. Tři referenční enginy (Basalt, Gufo, oMLX), modely a návody krok za krokem.',
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Čeština', lang: 'cs' },
      },
      lastUpdated: false,
      customCss: ['./src/styles/custom.css'],
      components: {
        Head: './src/components/Head.astro',
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/Footer.astro',
        SiteTitle: './src/components/SiteTitle.astro',
      },
      head: [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' } },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: 'LOCALinference' } },
        { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://www.localinference.cz/og-cz.png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'LOCALinference — lokální AI na 128 GB' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://www.localinference.cz/og-cz.png' } },
        {
          tag: 'link',
          attrs: {
            rel: 'alternate',
            type: 'application/rss+xml',
            title: 'LOCALinference — novinky',
            href: '/zdroje/novinky/rss.xml',
          },
        },
        ...umami,
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          content: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'LOCALinference',
            url: 'https://www.localinference.cz/',
            inLanguage: 'cs',
          }),
        },
        {
          tag: 'script',
          attrs: { type: 'application/ld+json' },
          content: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Hell Solutions s.r.o.',
            url: 'https://www.localinference.cz/',
            identifier: '28697278',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Budějovická 601',
              postalCode: '140 00',
              addressLocality: 'Praha 4',
              addressCountry: 'CZ',
            },
          }),
        },
      ],
      sidebar: [
        {
          label: 'Začínáme',
          items: [{ autogenerate: { directory: 'zaciname' } }],
        },
        {
          label: 'AI boxy',
          items: [
            { label: 'Co je AI box', link: '/zarizeni/ai-boxy/' },
            { label: 'Srovnání', link: '/zarizeni/srovnani/' },
            { label: '64 GB zařízení', link: '/zarizeni/64gb/' },
            { label: 'Mac Studio 64 GB', link: '/zarizeni/mac-studio-64/' },
            { label: 'GMKtec EVO-X2 64 GB', link: '/zarizeni/strix-halo-64/' },
            { label: 'RTX Spark mini 64 GB', link: '/zarizeni/rtx-spark-mini-64/' },
            { label: 'DGX Spark', link: '/zarizeni/dgx-spark/' },
            { label: 'Strix Halo', link: '/zarizeni/strix-halo/' },
            { label: 'Gorgon Halo 192 GB', link: '/zarizeni/gorgon-halo/' },
            { label: 'RTX Spark mini', link: '/zarizeni/rtx-spark-mini/' },
            { label: 'Mac Studio', link: '/zarizeni/mac-studio/' },
          ],
        },
        {
          label: 'AI notebooky',
          items: [
            { label: 'Co je AI notebook', link: '/zarizeni/ai-notebooky/' },
            { label: 'RTX Spark notebook', link: '/zarizeni/rtx-spark-notebook/' },
            { label: 'MacBook Pro', link: '/zarizeni/macbook-pro/' },
            { label: 'MacBook Pro 64 GB', link: '/zarizeni/macbook-pro-64/' },
            { label: 'RTX Spark notebook 64 GB', link: '/zarizeni/rtx-spark-notebook-64/' },
          ],
        },
        {
          label: 'Výběr',
          items: [{ autogenerate: { directory: 'vyber' } }],
        },
        {
          label: 'Kde koupit',
          items: [{ label: 'Kde koupit zařízení pro lokální AI', link: '/kde-koupit/' }],
        },
        {
          label: 'Enginy',
          items: [
            { label: 'Přehled', link: '/enginy/' },
            { label: 'Basalt (NVIDIA)', link: '/enginy/basalt/' },
            { label: 'Gufo (AMD)', link: '/enginy/gufo/' },
            { label: 'oMLX (Mac)', link: '/enginy/omlx/' },
          ],
        },
        {
          label: 'Model',
          items: [{ autogenerate: { directory: 'modely' } }],
        },
        {
          label: 'Generování',
          items: [
            { label: 'Přehled', link: '/generovani/' },
            { label: 'Obrázky', link: '/generovani/obrazky/' },
            {
              label: 'Recepty',
              items: [
                { label: 'Přehled receptů', link: '/generovani/recepty/' },
                { label: 'Windows', link: '/generovani/recepty/windows/' },
                { label: 'macOS', link: '/generovani/recepty/macos/' },
                { label: 'DGX OS', link: '/generovani/recepty/dgx-os/' },
                { label: 'Linux', link: '/generovani/recepty/linux/' },
              ],
            },
            { label: 'Úprava obrázků', link: '/generovani/uprava-obrazku/' },
            { label: 'Video', link: '/generovani/video/' },
            { label: 'Úprava videa', link: '/generovani/uprava-videa/' },
            { label: 'Rozhýbání', link: '/generovani/rozhybani-obrazku/' },
            { label: 'Audio', link: '/generovani/audio/' },
            { label: 'Překlady', link: '/generovani/preklady/' },
            { label: '3D', link: '/generovani/3d/' },
            { label: 'Herní prvky', link: '/generovani/herni-prvky/' },
            { label: 'Licence', link: '/generovani/licence/' },
          ],
        },
        {
          label: 'Návody',
          items: [{ autogenerate: { directory: 'navody' } }],
        },
        {
          label: 'Slovník',
          items: [
            { label: 'Přehled', link: '/slovnik/' },
            {
              label: 'Výkon a měření',
              items: [{ autogenerate: { directory: 'slovnik/vykon' } }],
            },
            {
              label: 'Software a runtime',
              items: [{ autogenerate: { directory: 'slovnik/software' } }],
            },
            {
              label: 'Paměť a model',
              items: [{ autogenerate: { directory: 'slovnik/pamet' } }],
            },
            {
              label: 'Provoz a hardware',
              items: [{ autogenerate: { directory: 'slovnik/provoz' } }],
            },
          ],
        },
        {
          label: 'Rychlost a měření',
          items: [
            { autogenerate: { directory: 'rychlost' } },
            {
              label: 'Datové karty',
              items: [
                { label: 'Přehled', link: '/data/' },
                { label: 'Data: modely na Strix Halo', link: '/data/qwen3-8-flash-next-strix-halo/' },
              ],
            },
          ],
        },
        {
          label: 'Témata',
          items: [
            { label: 'Přehled témat', link: '/temata/' },
            {
              label: 'Cena a výběr',
              items: [
                { label: 'Cena lokální AI', link: '/temata/cena-lokalni-ai/' },
                { label: '128 GB paměti', link: '/temata/128gb-unified-memory/' },
                { label: 'Lokální AI pro firmy', link: '/temata/lokalni-ai-pro-firmy/' },
              ],
            },
            {
              label: 'Zařízení',
              items: [
                { label: 'DGX Spark', link: '/temata/dgx-spark/' },
                { label: 'Strix Halo', link: '/temata/strix-halo/' },
                { label: 'RTX Spark', link: '/temata/rtx-spark/' },
              ],
            },
            { label: 'Modely katalogu', link: '/modely/' },
            { label: 'Context engineering', link: '/temata/kontext-engineering/' },
            { label: 'Kvantizace v praxi', link: '/temata/kvantizace-v-praxi/' },
            { label: 'Elektřina, hluk a teplo', link: '/temata/elektrina-hluk-teplo/' },
            {
              label: 'Windows 11',
              link: '/temata/lokalni-ai-na-windows-11/',
            },
            {
              label: 'Generování',
              items: [
                { label: 'Obrázky', link: '/temata/lokalni-ai-na-obrazky/' },
                { label: 'Video', link: '/temata/lokalni-ai-na-video/' },
                { label: 'Audio', link: '/temata/lokalni-ai-na-audio/' },
                { label: '3D', link: '/temata/lokalni-ai-na-3d/' },
              ],
            },
            {
              label: 'Abliterace',
              items: [{ autogenerate: { directory: 'temata/abliterace' } }],
            },
            {
              label: 'Agenti a automatizace',
              items: [{ autogenerate: { directory: 'temata/agenti' } }],
            },
            {
              label: 'Čeština a dokumenty',
              items: [{ autogenerate: { directory: 'temata/cestina' } }],
            },
            {
              label: 'RAG a dokumenty',
              items: [{ autogenerate: { directory: 'temata/rag' } }],
            },
            {
              label: 'Provoz a bezpečnost',
              items: [{ autogenerate: { directory: 'temata/provoz' } }],
            },
            {
              label: 'Dropcord',
              items: [
                { label: 'Přehled', link: '/temata/dropcord/' },
                { label: 'Jak funguje', link: '/temata/dropcord/jak-funguje/' },
                { label: 'Bezpečnost', link: '/temata/dropcord/bezpecnost/' },
                { label: 'Pro agenty', link: '/temata/dropcord/pro-agenty/' },
                { label: 'Pro tým', link: '/temata/dropcord/tym/' },
                { label: 'Srovnání', link: '/temata/dropcord/srovnani/' },
              ],
            },
            {
              label: 'Praxe pro profese',
              items: [{ autogenerate: { directory: 'temata/praxe' } }],
            },
          ],
        },
        {
          label: 'Zdroje',
          items: [{ autogenerate: { directory: 'zdroje' } }],
        },
        {
          label: 'O webu',
          items: [{ autogenerate: { directory: 'o-webu' } }],
        },
      ],
    }),
  ],
});
