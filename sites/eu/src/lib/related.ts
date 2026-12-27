import { getSlovnikEn } from './data';

export type RelatedLink = { href: string; label: string };

const l = (href: string, label: string): RelatedLink => ({ href, label });
const topic = (slug: string, label: string): RelatedLink => l(`/topics/${slug}/`, label);
const model = (id: string, label: string): RelatedLink => l(`/models/${id}/`, label);

const LINK = {
  compare: l('/devices/compare/', 'Compare 64/128/192 GB devices'),
  devices64: l('/devices/64gb/', '64 GB devices overview'),
  configs: l('/devices/configurations/', 'All OEM configurations'),
  aiLaptops: l('/devices/ai-laptops/', 'AI laptops overview'),
  models: l('/models/', 'Models overview and support matrix'),
  engines: l('/engines/', 'Reference engines overview'),

  guideMac: l('/guides/mac/', 'Mac first-run guide'),
  guideRtx: l('/guides/rtx-spark/', 'RTX Spark first-run guide'),
  guideStrix: l('/guides/strix-halo/', 'Strix Halo first-run guide'),
  guideDgx: l('/guides/dgx-spark/', 'DGX Spark first-run guide'),

  engineBasalt: l('/engines/basalt/', 'Basalt engine (NVIDIA)'),
  engineGufo: l('/engines/gufo/', 'Gufo engine (AMD)'),
  engineOmlx: l('/engines/omlx/', 'oMLX engine (Apple Silicon)'),

  devDgx: l('/devices/dgx-spark/', 'NVIDIA DGX Spark 128 GB'),
  devRtxMini: l('/devices/rtx-spark-mini/', 'RTX Spark mini 128 GB'),
  devRtxMini64: l('/devices/rtx-spark-mini-64/', 'RTX Spark mini 64 GB'),
  devRtxNote: l('/devices/rtx-spark-notebook/', 'RTX Spark notebook 128 GB'),
  devRtxNote64: l('/devices/rtx-spark-notebook-64/', 'RTX Spark notebook 64 GB'),
  devStrix: l('/devices/strix-halo/', 'Strix Halo 128 GB'),
  devStrix64: l('/devices/strix-halo-64/', 'GMKtec EVO-X2 64 GB (Strix Halo)'),
  devGorgon: l('/devices/gorgon-halo/', 'Gorgon Halo 192 GB'),
  devMacStudio: l('/devices/mac-studio/', 'Mac Studio 128 GB'),
  devMacStudio64: l('/devices/mac-studio-64/', 'Mac Studio 64 GB'),
  devMacBook: l('/devices/macbook-pro/', 'MacBook Pro 128 GB'),
  devMacBook64: l('/devices/macbook-pro-64/', 'MacBook Pro 64 GB'),

  mQwen4: model('qwen4-35b-a3b', 'Qwen4-35B-A3B'),
  mQwen378: model('qwen3-8-27b', 'Qwen3.8-27B'),
  mGemma: model('gemma-4-26b-a4b', 'Gemma 4 26B A4B'),
  mMuse: model('muse-glimmer-1-5-30b', 'Muse Glimmer 1.5 30B'),
  mInkling: model('inkling-2-mini', 'Inkling 2 Mini'),
  mFlash: model('qwen3-8-flash-next', 'Qwen3.8 Flash Next (legacy)'),
  mMistral: model('mistral-5-nano', 'Mistral 5 Nano'),

  tDgx: topic('dgx-spark', 'DGX Spark: price and performance'),
  tStrix: topic('strix-halo', 'Strix Halo: price and performance'),
  tRtx: topic('rtx-spark', 'RTX Spark: mini and notebook'),
  tMemory: topic('128gb-unified-memory', '64 GB vs 128 GB unified memory'),
  tCost: topic('cost-of-local-ai', 'What local AI costs'),
  tBusiness: topic('local-ai-for-business', 'Local AI for business'),
  tWindows: topic('local-ai-on-windows-11', 'Local AI on Windows 11'),
  tQwen: topic('qwen3-8-flash-next', 'Qwen3.8 Flash Next (legacy) on 128 GB'),

  dUnified: l('/dictionary/memory/unified-memory/', 'Unified memory'),
  dBandwidth: l('/dictionary/performance/memory-bandwidth/', 'Memory bandwidth'),
  dKv: l('/dictionary/memory/kv-cache/', 'KV cache'),
  dContext: l('/dictionary/memory/context/', 'Context window'),
  dDecode: l('/dictionary/performance/decode/', 'Decode: generating the answer'),
  dPrefill: l('/dictionary/performance/prefill/', 'Prefill: reading the prompt'),
  dTtft: l('/dictionary/performance/ttft/', 'TTFT: time to first token'),
  dConcurrency: l('/dictionary/performance/concurrency/', 'Concurrency: users at once'),
  dQuant: l('/dictionary/software/quantization/', 'Quantization'),
  dThrottling: l('/dictionary/operations/throttling/', 'Throttling'),
  dGtt: l('/dictionary/memory/gtt/', 'GTT: memory for the GPU on Strix Halo'),
  dCuda: l('/dictionary/software/cuda/', 'CUDA'),
  dNvfp4: l('/dictionary/software/nvfp4/', 'NVFP4'),
  dMlx: l('/dictionary/software/mlx/', 'MLX on Apple Silicon'),
  dBasalt: l('/dictionary/software/basalt/', 'Basalt'),
  dGufo: l('/dictionary/software/gufo/', 'Gufo'),
  dOmlx: l('/dictionary/software/omlx/', 'oMLX'),
};

const MODELS_64_BASALT: RelatedLink[] = [
  LINK.mQwen4,
  LINK.mQwen378,
  LINK.mGemma,
  LINK.mMuse,
  LINK.mInkling,
];
const MODELS_128_BASALT: RelatedLink[] = [
  ...MODELS_64_BASALT,
  LINK.mFlash,
  LINK.mMistral,
];
const MODELS_64_GUFO: RelatedLink[] = [LINK.mQwen4, LINK.mQwen378, LINK.mInkling];
const MODELS_128_GUFO: RelatedLink[] = [...MODELS_64_GUFO, LINK.mFlash];
const need128 = (link: RelatedLink): RelatedLink => ({
  href: link.href,
  label: `${link.label} (needs 128 GB)`,
});

const MODEL_LINKS_SMALL = MODELS_64_BASALT;

/** Contextual links for a device page: guides, engine, topics, extra models, dictionary. */
export function deviceRelated(z: {
  id: string;
  pamet_gb: number;
  platforma: string;
  engine: string;
  kategorie: string;
}): { primary: RelatedLink[]; dictionary: RelatedLink[] } {
  const id = z.id;
  const isLaptop = z.kategorie === 'notebook';
  const is64 = z.pamet_gb <= 64;
  const platform = z.platforma;
  const engineDict =
    z.engine === 'gufo' ? LINK.dGufo : z.engine === 'omlx' ? LINK.dOmlx : LINK.dBasalt;
  const enginePage =
    z.engine === 'gufo' ? LINK.engineGufo : z.engine === 'omlx' ? LINK.engineOmlx : LINK.engineBasalt;
  const guide =
    z.engine === 'gufo'
      ? LINK.guideStrix
      : z.engine === 'omlx'
        ? LINK.guideMac
        : id.startsWith('dgx')
          ? LINK.guideDgx
          : LINK.guideRtx;

  const primary: RelatedLink[] = [guide, enginePage];

  if (id === 'dgx-spark') {
    primary.push(
      LINK.tDgx,
      LINK.tMemory,
      LINK.tCost,
      LINK.tBusiness,
      LINK.mFlash,
      LINK.mMistral,
      LINK.models,
      LINK.configs,
      LINK.compare,
    );
  } else if (id.startsWith('rtx-spark')) {
    primary.push(
      LINK.tRtx,
      LINK.tWindows,
      LINK.tMemory,
      LINK.tCost,
      LINK.models,
      LINK.compare,
    );
    if (is64) {
      primary.push(...MODELS_64_BASALT, need128(LINK.mFlash), need128(LINK.mMistral));
      primary.push(LINK.devices64);
    } else {
      primary.push(LINK.mFlash, LINK.mMistral);
    }
    if (id === 'rtx-spark-mini' || id === 'rtx-spark-mini-64') primary.push(LINK.configs);
    if (isLaptop) primary.push(LINK.aiLaptops);
  } else if (id === 'strix-halo' || id === 'strix-halo-64' || id === 'gorgon-halo') {
    primary.push(LINK.tStrix, LINK.tWindows, LINK.tMemory, LINK.tCost, LINK.models, LINK.compare);
    if (id === 'strix-halo-64') {
      primary.push(...MODELS_64_GUFO, need128(LINK.mFlash), LINK.devices64);
    } else if (id === 'strix-halo') {
      primary.push(LINK.mFlash);
      primary.push(LINK.configs);
    } else {
      primary.push(LINK.mFlash);
    }
  } else if (id.startsWith('mac-') || id.startsWith('macbook-')) {
    primary.push(LINK.tMemory, LINK.tCost, LINK.tBusiness, LINK.models, LINK.compare);
    if (is64) {
      primary.push(...MODELS_64_BASALT, need128(LINK.mFlash), need128(LINK.mMistral));
      primary.push(LINK.devices64);
    } else {
      primary.push(...MODEL_LINKS_SMALL, LINK.mFlash, LINK.mMistral);
    }
    if (isLaptop) primary.push(LINK.aiLaptops);
  }

  const dictionary: RelatedLink[] = [engineDict, LINK.dUnified, LINK.dBandwidth, LINK.dKv];
  if (platform === 'nvidia') dictionary.push(LINK.dCuda, LINK.dQuant, LINK.dPrefill);
  else if (platform === 'amd-gfx1151') dictionary.push(LINK.dGtt, LINK.dPrefill, LINK.dQuant);
  else dictionary.push(LINK.dMlx, LINK.dContext, LINK.dDecode);
  if (isLaptop) dictionary.push(LINK.dThrottling);
  else dictionary.push(LINK.dContext);

  return { primary, dictionary };
}

/** Related links for an OEM configuration page. */
export function configurationRelated(familyId: string, pametGb: number): RelatedLink[] {
  const isGufo = familyId === 'strix-halo';
  const ma128 = pametGb >= 128;

  const guide =
    familyId === 'dgx-spark'
      ? LINK.guideDgx
      : familyId === 'strix-halo'
        ? LINK.guideStrix
        : LINK.guideRtx;
  const enginePage = isGufo ? LINK.engineGufo : LINK.engineBasalt;
  const platformTopic =
    familyId === 'dgx-spark' ? LINK.tDgx : familyId === 'strix-halo' ? LINK.tStrix : LINK.tRtx;
  const engineDict = isGufo ? LINK.dGufo : LINK.dBasalt;

  let models: RelatedLink[];
  if (isGufo) {
    models = ma128 ? MODELS_128_GUFO : [...MODELS_64_GUFO, need128(LINK.mFlash)];
  } else {
    models = ma128 ? MODELS_128_BASALT : [...MODELS_64_BASALT, need128(LINK.mFlash), need128(LINK.mMistral)];
  }

  const result: RelatedLink[] = [guide, enginePage, ...models, platformTopic, LINK.tMemory, LINK.tCost];
  if (familyId !== 'dgx-spark') result.push(LINK.tWindows);
  result.push(LINK.dUnified, LINK.dBandwidth, LINK.dQuant, engineDict);
  if (!isGufo) result.push(LINK.dCuda);
  else result.push(LINK.dGtt);
  return result;
}

const GEN_LINKS = {
  index: l('/generation/', 'Local generation overview'),
  images: l('/generation/images/', 'Local AI for images'),
  imageEditing: l('/generation/image-editing/', 'Image editing'),
  video: l('/generation/video/', 'Local AI for video'),
  videoEditing: l('/generation/video-editing/', 'Video editing'),
  imageToVideo: l('/generation/image-to-video/', 'Image to video'),
  audio: l('/generation/audio/', 'Local AI for audio'),
  translation: l('/generation/translation/', 'Speech translation'),
  threeD: l('/generation/3d/', 'Local AI for 3D'),
  gameAssets: l('/generation/game-assets/', 'Game assets'),
  licensing: l('/generation/licensing/', 'Generation Licensing'),
  recipes: l('/generation/recipes/', 'Generation recipes'),
  recipesLinux: l('/generation/recipes/linux/', 'Linux ComfyUI recipe'),
  recipesWindows: l('/generation/recipes/windows/', 'Windows ComfyUI recipe'),
  recipesMac: l('/generation/recipes/macos/', 'macOS ComfyUI recipe'),
};

const GEN_DEVICES = [LINK.devMacStudio, LINK.devDgx, LINK.devStrix, LINK.devRtxMini];

/** Links for the 12 dynamic /topics/<slug>/ pages. */
export function topicRelated(slug: string): RelatedLink[] {
  switch (slug) {
    case 'strix-halo':
      return [
        LINK.devStrix,
        LINK.devStrix64,
        LINK.devGorgon,
        LINK.guideStrix,
        LINK.engineGufo,
        LINK.mQwen4,
        LINK.mQwen378,
        LINK.mInkling,
        LINK.mFlash,
        LINK.tMemory,
        LINK.tCost,
        LINK.tWindows,
        LINK.dUnified,
        LINK.dGtt,
      ];
    case 'rtx-spark':
      return [
        LINK.devRtxMini,
        LINK.devRtxMini64,
        LINK.devRtxNote,
        LINK.devRtxNote64,
        LINK.guideRtx,
        LINK.engineBasalt,
        LINK.mQwen4,
        LINK.mFlash,
        LINK.mMistral,
        LINK.tWindows,
        LINK.tMemory,
        LINK.tCost,
        LINK.dCuda,
        LINK.dThrottling,
      ];
    case 'dgx-spark':
      return [
        LINK.devDgx,
        LINK.configs,
        LINK.guideDgx,
        LINK.engineBasalt,
        LINK.mQwen4,
        LINK.mQwen378,
        LINK.mFlash,
        LINK.mMistral,
        LINK.tMemory,
        LINK.tCost,
        LINK.tBusiness,
        LINK.dCuda,
        LINK.dNvfp4,
        LINK.dUnified,
      ];
    case 'qwen3-8-flash-next':
      return [
        l('/models/qwen3-8-flash-next/', 'Qwen3.8 Flash Next (legacy) model page'),
        LINK.mMistral,
        LINK.mQwen4,
        LINK.devStrix,
        LINK.devDgx,
        LINK.devRtxMini,
        LINK.devMacStudio,
        LINK.tMemory,
        LINK.tCost,
        LINK.tBusiness,
        LINK.dUnified,
        LINK.dKv,
        LINK.dQuant,
        LINK.engines,
      ];
    case '128gb-unified-memory':
      return [
        LINK.devices64,
        LINK.compare,
        LINK.devStrix,
        LINK.devStrix64,
        LINK.devDgx,
        LINK.devMacStudio64,
        LINK.devRtxMini64,
        LINK.mFlash,
        LINK.mMistral,
        LINK.mQwen4,
        LINK.tCost,
        LINK.tQwen,
        LINK.dUnified,
        LINK.dKv,
      ];
    case 'cost-of-local-ai':
      return [
        LINK.devices64,
        LINK.compare,
        LINK.devStrix64,
        LINK.devRtxMini64,
        LINK.devMacStudio64,
        LINK.devStrix,
        LINK.devDgx,
        LINK.devMacStudio,
        LINK.tBusiness,
        LINK.tMemory,
        l('/topics/dropcord/', 'Dropcord: sharing a local model'),
        topic('electricity-noise-heat', 'Electricity, noise and heat'),
        l('/choosing/budget/', 'Choosing by budget'),
        LINK.dUnified,
        LINK.dDecode,
      ];
    case 'local-ai-for-business':
      return [
        LINK.devStrix64,
        LINK.devRtxMini64,
        LINK.devMacStudio64,
        LINK.devDgx,
        LINK.compare,
        LINK.tCost,
        LINK.tMemory,
        LINK.tWindows,
        topic('agents', 'Agents and automation'),
        topic('operations/gdpr-and-ai-act', 'GDPR and the AI Act'),
        topic('operations/security', 'Operations security'),
        topic('rag', 'RAG and documents'),
        l('/topics/dropcord/team/', 'Dropcord for teams and companies'),
        l('/topics/dropcord/security/', 'Dropcord security and limits'),
        l('/choosing/how-many-users/', 'How many users one device serves'),
        l('/choosing/safe-choice/', 'The safe choice'),
      ];
    case 'local-ai-on-windows-11':
      return [
        LINK.devRtxMini,
        LINK.devRtxMini64,
        LINK.devRtxNote64,
        LINK.devStrix,
        LINK.devStrix64,
        LINK.aiLaptops,
        LINK.guideRtx,
        LINK.guideStrix,
        LINK.engineBasalt,
        LINK.tRtx,
        LINK.tStrix,
        LINK.dCuda,
        l('/dictionary/software/wsl2/', 'WSL2 on Windows'),
        LINK.dThrottling,
        l('/topics/dropcord/', 'Dropcord: remote access without open ports'),
      ];
    case 'local-ai-images':
      return [
        GEN_LINKS.images,
        GEN_LINKS.imageEditing,
        GEN_LINKS.recipes,
        GEN_LINKS.licensing,
        l('/dictionary/software/diffusion/', 'Diffusion'),
        l('/dictionary/software/lora/', 'LoRA'),
        l('/dictionary/software/inpainting/', 'Inpainting'),
        l('/dictionary/software/upscaling/', 'Upscaling'),
        topic('local-ai-video', 'Local AI for video'),
        topic('local-ai-3d', 'Local AI for 3D'),
        ...GEN_DEVICES,
      ];
    case 'local-ai-video':
      return [
        GEN_LINKS.video,
        GEN_LINKS.imageToVideo,
        GEN_LINKS.videoEditing,
        GEN_LINKS.recipes,
        GEN_LINKS.licensing,
        l('/dictionary/software/diffusion/', 'Diffusion'),
        l('/dictionary/software/lora/', 'LoRA'),
        l('/dictionary/software/vision/', 'Vision'),
        topic('local-ai-images', 'Local AI for images'),
        topic('local-ai-3d', 'Local AI for 3D'),
        ...GEN_DEVICES,
      ];
    case 'local-ai-audio':
      return [
        GEN_LINKS.audio,
        GEN_LINKS.translation,
        GEN_LINKS.recipes,
        GEN_LINKS.licensing,
        l('/dictionary/software/tts/', 'TTS: text to speech'),
        l('/dictionary/software/stt/', 'STT: speech to text'),
        l('/dictionary/software/lora/', 'LoRA'),
        l('/dictionary/software/vision/', 'Vision'),
        topic('local-ai-images', 'Local AI for images'),
        topic('local-ai-video', 'Local AI for video'),
        ...GEN_DEVICES,
      ];
    case 'local-ai-3d':
      return [
        GEN_LINKS.threeD,
        GEN_LINKS.gameAssets,
        GEN_LINKS.recipes,
        GEN_LINKS.licensing,
        l('/dictionary/software/pbr/', 'PBR materials'),
        l('/dictionary/software/diffusion/', 'Diffusion'),
        l('/dictionary/software/lora/', 'LoRA'),
        l('/dictionary/software/vision/', 'Vision'),
        topic('local-ai-images', 'Local AI for images'),
        topic('local-ai-video', 'Local AI for video'),
        ...GEN_DEVICES,
      ];
    default:
      return [LINK.compare, GEN_LINKS.index, l('/topics/', 'Topics overview'), LINK.models];
  }
}

/* ---------- Dictionary: related terms + topics, devices and models ---------- */

let dictTitles: Map<string, string> | null = null;
function dictLink(key: string): RelatedLink {
  if (!dictTitles) {
    dictTitles = new Map(getSlovnikEn().map((e) => [`${e.group}/${e.slug}`, e.title]));
  }
  return { href: `/dictionary/${key}/`, label: dictTitles.get(key) ?? key };
}

const T = {
  rag: topic('rag', 'RAG and documents'),
  ragChunking: topic('rag/chunking', 'Chunking documents for RAG'),
  ragEmbeddings: topic('rag/embeddings-in-practice', 'Embeddings in practice'),
  ragCitations: topic('rag/citations-and-evaluation', 'RAG citations and evaluation'),
  ragPdf: topic('rag/pdf-and-scans', 'PDFs and scans in RAG'),
  ragPermissions: topic('rag/permissions-and-security', 'RAG permissions and security'),
  context: topic('context-engineering', 'Context engineering'),
  quantization: topic('quantization-in-practice', 'Quantization in practice'),
  routing: topic('model-routing', 'Model routing'),
  observability: topic('observability', 'Observability'),
  agents: topic('agents', 'Agents and automation'),
  agentSecurity: topic('agents/agent-security', 'Agent security'),
  agentFunction: topic('agents/function-calling', 'Function calling in practice'),
  agentMcp: topic('agents/mcp', 'MCP in practice'),
  agentCoding: topic('agents/coding-agents', 'Coding agents'),
  agentWhere: topic('agents/where-to-run-agents', 'Where to run agents'),
  agentOpenCode: topic('agents/tools/opencode-and-openchamber', 'OpenCode and OpenChamber'),
  agentMemory: topic('agent-memory', 'Agent memory'),
  toolDesign: topic('tool-design', 'Tool design'),
  backups: topic('backups-and-recovery', 'Backups and recovery'),
  opsSecurity: topic('operations/security', 'Operations security'),
  opsMonitoring: topic('operations/monitoring', 'Monitoring'),
  opsApi: topic('operations/api-server', 'Running a local API server'),
  opsGdpr: topic('operations/gdpr-and-ai-act', 'GDPR and the AI Act'),
  opsSandbox: topic('operations/agent-sandbox', 'Agent sandbox'),
  opsTrouble: topic('operations/troubleshooting', 'Troubleshooting'),
  opsUpdates: topic('operations/updates', 'Updates and rollback'),
  electricity: topic('electricity-noise-heat', 'Electricity, noise and heat'),
  images: topic('local-ai-images', 'Local AI for images'),
  video: topic('local-ai-video', 'Local AI for video'),
  audio: topic('local-ai-audio', 'Local AI for audio'),
  threeD: topic('local-ai-3d', 'Local AI for 3D'),
  abliteration: topic('abliteration', 'Abliteration overview'),
  czechDocs: topic('czech-and-documents/data-extraction', 'Data extraction and documents'),
  developers: topic('practice/developers', 'Local AI for developers'),
  business: LINK.tBusiness,
  memory128: LINK.tMemory,
  cost: LINK.tCost,
  windows: LINK.tWindows,
  qwenTopic: LINK.tQwen,
  strixTopic: LINK.tStrix,
  rtxTopic: LINK.tRtx,
  dgxTopic: LINK.tDgx,
  roofline: l('/speed/roofline/', 'Roofline model'),
  calculator: l('/speed/calculator/', 'Speed calculator'),
  measurements: l('/sources/measurements/', 'Measurement table'),
  faq: l('/getting-started/faq/', 'FAQ'),
  howItWorks: l('/getting-started/how-it-works/', 'How local AI works'),
  howManyUsers: l('/choosing/how-many-users/', 'How many users one device serves'),
  guides: l('/guides/', 'First-run guides'),
  models: LINK.models,
  whyMoe: l('/models/why-moe/', 'Why MoE models'),
  abliteratedModel: l('/models/qwen3-8-flash-next-abliterated/', 'Qwen3.8 Flash Next abliterated'),
  genIndex: GEN_LINKS.index,
  genImages: GEN_LINKS.images,
  genImageEditing: GEN_LINKS.imageEditing,
  genVideo: GEN_LINKS.video,
  genVideoEditing: GEN_LINKS.videoEditing,
  genAudio: GEN_LINKS.audio,
  genTranslation: GEN_LINKS.translation,
  gen3d: GEN_LINKS.threeD,
  genGameAssets: GEN_LINKS.gameAssets,
  genLicensing: GEN_LINKS.licensing,
  genRecipes: GEN_LINKS.recipes,
  genRecipesLinux: GEN_LINKS.recipesLinux,
  genRecipesWindows: GEN_LINKS.recipesWindows,
  genRecipesMac: GEN_LINKS.recipesMac,
  devDgx: LINK.devDgx,
  devRtxMini: LINK.devRtxMini,
  devRtxMini64: LINK.devRtxMini64,
  devRtxNote: LINK.devRtxNote,
  devRtxNote64: LINK.devRtxNote64,
  devStrix: LINK.devStrix,
  devStrix64: LINK.devStrix64,
  devGorgon: LINK.devGorgon,
  devMacStudio: LINK.devMacStudio,
  devMacStudio64: LINK.devMacStudio64,
  devMacBook: LINK.devMacBook,
  devMacBook64: LINK.devMacBook64,
  devCompare: LINK.compare,
  dev64: LINK.devices64,
  engBasalt: LINK.engineBasalt,
  engGufo: LINK.engineGufo,
  engOmlx: LINK.engineOmlx,
  guideRtx: LINK.guideRtx,
  guideStrix: LINK.guideStrix,
  guideMac: LINK.guideMac,
  guideDgx: LINK.guideDgx,
  mQwen4: LINK.mQwen4,
  mQwen378: LINK.mQwen378,
  mGemma: LINK.mGemma,
  mMuse: LINK.mMuse,
  mInkling: LINK.mInkling,
  mFlash: LINK.mFlash,
  mMistral: LINK.mMistral,
};

type DictSpec = { related: string[]; extra: RelatedLink[] };

const D: Record<string, DictSpec> = {
  // performance
  'performance/ttft': {
    related: ['performance/decode', 'performance/prefill', 'performance/tokens-per-second'],
    extra: [T.context, T.rag, T.roofline, T.devCompare],
  },
  'performance/prefill': {
    related: ['performance/ttft', 'performance/decode', 'performance/memory-bandwidth', 'performance/batch-size'],
    extra: [T.context, T.ragPdf, T.devStrix, T.roofline],
  },
  'performance/decode': {
    related: ['performance/ttft', 'performance/tokens-per-second', 'performance/memory-bandwidth', 'performance/batch-size'],
    extra: [T.roofline, T.models, T.devCompare, T.cost],
  },
  'performance/tokens-per-second': {
    related: ['performance/decode', 'performance/ttft', 'performance/memory-bandwidth', 'performance/concurrency'],
    extra: [T.roofline, T.calculator, T.measurements, T.devCompare],
  },
  'performance/concurrency': {
    related: ['performance/parallelism', 'performance/batch-size', 'performance/tokens-per-second'],
    extra: [T.opsApi, T.opsMonitoring, T.devGorgon, T.howManyUsers],
  },
  'performance/parallelism': {
    related: ['performance/concurrency', 'memory/offload', 'memory/vram', 'performance/memory-bandwidth'],
    extra: [T.devGorgon, T.devCompare, T.whyMoe, T.models],
  },
  'performance/memory-bandwidth': {
    related: ['performance/decode', 'performance/prefill', 'performance/tflops', 'memory/unified-memory'],
    extra: [T.devCompare, T.roofline, T.mFlash, T.memory128],
  },
  'performance/tflops': {
    related: ['performance/memory-bandwidth', 'performance/prefill', 'performance/decode'],
    extra: [T.roofline, T.calculator, T.devCompare, T.whyMoe],
  },
  'performance/batch-size': {
    related: ['performance/concurrency', 'performance/decode', 'performance/prefill', 'performance/ttft'],
    extra: [T.opsApi, T.opsMonitoring, T.roofline, T.howManyUsers],
  },

  // software
  'software/cuda': {
    related: ['software/rocm', 'software/basalt', 'software/nvfp4', 'memory/vram'],
    extra: [T.devDgx, T.devRtxMini, T.guideRtx, T.engBasalt, T.windows, T.guideDgx],
  },
  'software/rocm': {
    related: ['software/cuda', 'software/gufo', 'software/vulkan', 'memory/gtt'],
    extra: [T.engGufo, T.devStrix, T.devStrix64, T.guideStrix, T.strixTopic, T.genRecipesLinux],
  },
  'software/vllm': {
    related: ['software/llamacpp', 'software/ollama', 'software/gguf', 'memory/paged-attention'],
    extra: [LINK.engines, T.models, T.opsApi, T.observability, T.devCompare],
  },
  'software/llamacpp': {
    related: ['software/vllm', 'software/ollama', 'software/gguf', 'software/quantization'],
    extra: [LINK.engines, T.models, T.quantization, T.guides, T.dev64],
  },
  'software/quantization': {
    related: ['software/nvfp4', 'software/gguf', 'memory/kv-cache', 'memory/offload'],
    extra: [T.quantization, T.memory128, T.models, T.dev64, LINK.engines],
  },
  'software/gguf': {
    related: ['software/quantization', 'software/nvfp4', 'software/llamacpp', 'software/ollama'],
    extra: [T.quantization, T.models, T.engGufo, T.guideStrix, T.dev64],
  },
  'software/huggingface': {
    related: ['software/gguf', 'software/lora', 'software/quantization', 'software/embeddings'],
    extra: [T.models, T.whyMoe, T.quantization, T.abliteration],
  },
  'software/nvfp4': {
    related: ['software/quantization', 'software/gguf', 'software/mtp', 'software/cuda'],
    extra: [T.quantization, T.engBasalt, T.devDgx, T.mFlash, T.guideDgx],
  },
  'software/mtp': {
    related: ['performance/decode', 'performance/tokens-per-second', 'software/nvfp4', 'memory/prefix-caching'],
    extra: [T.mFlash, T.roofline, T.measurements, LINK.engines],
  },
  'software/ollama': {
    related: ['software/llamacpp', 'software/vllm', 'software/gguf', 'software/quantization'],
    extra: [topic('agents/tools/lm-studio', 'LM Studio'), LINK.engines, T.guides, T.models, T.dev64],
  },
  'software/vulkan': {
    related: ['software/rocm', 'software/cuda', 'software/diffusion', 'software/gguf'],
    extra: [T.images, T.genRecipesLinux, T.genRecipesWindows, T.devStrix, T.genIndex],
  },
  'software/wsl2': {
    related: ['software/cuda', 'software/rocm', 'software/vllm'],
    extra: [T.windows, T.guideRtx, T.devRtxMini64, T.devRtxNote, T.engBasalt],
  },
  'software/rag': {
    related: ['software/embeddings', 'software/vector-database', 'software/reranker', 'memory/kv-cache'],
    extra: [T.rag, T.ragChunking, T.ragEmbeddings, T.ragPdf, T.ragCitations, T.ragPermissions],
  },
  'software/vision': {
    related: ['software/ocr', 'software/diffusion', 'software/lora', 'software/inpainting'],
    extra: [T.models, T.mFlash, T.images, T.threeD, T.ragPdf],
  },
  'software/agentic-tasks': {
    related: ['software/function-calling', 'software/agent-harness', 'software/mcp', 'software/reasoning'],
    extra: [T.agents, T.agentWhere, T.agentCoding, T.agentFunction, T.agentSecurity, T.agentMcp],
  },
  'software/diffusion': {
    related: ['software/lora', 'software/inpainting', 'software/upscaling', 'software/vision'],
    extra: [T.images, T.genImages, T.genRecipes, T.genLicensing, T.video],
  },
  'software/lora': {
    related: ['software/diffusion', 'software/inpainting', 'software/upscaling', 'software/quantization'],
    extra: [T.images, T.video, T.genRecipes, T.genLicensing, T.quantization],
  },
  'software/pbr': {
    related: ['software/diffusion', 'software/vision', 'software/lora', 'software/upscaling'],
    extra: [T.threeD, T.gen3d, T.genGameAssets, T.genLicensing],
  },
  'software/tts': {
    related: ['software/stt', 'software/diffusion', 'software/lora'],
    extra: [T.audio, T.genAudio, T.genTranslation, T.genLicensing, T.genIndex],
  },
  'software/stt': {
    related: ['software/tts', 'software/vision', 'software/ocr', 'software/embeddings'],
    extra: [T.audio, T.genAudio, T.genTranslation, T.rag, T.genIndex],
  },
  'software/inpainting': {
    related: ['software/diffusion', 'software/lora', 'software/upscaling', 'software/vision'],
    extra: [T.images, T.genImageEditing, T.genImages, T.genRecipes],
  },
  'software/upscaling': {
    related: ['software/diffusion', 'software/inpainting', 'software/lora', 'software/vision'],
    extra: [T.images, T.video, T.genImages, T.genVideoEditing],
  },
  'software/abliteration': {
    related: ['software/reasoning', 'software/sampling-temperature', 'software/quantization', 'software/chat-template'],
    extra: [
      T.abliteration,
      topic('abliteration/how-abliteration-works', 'How abliteration works'),
      topic('abliteration/refusals', 'Refusals and abliteration'),
      topic('abliteration/risks-and-law', 'Abliteration risks and law'),
      topic('abliteration/running-on-128gb', 'Running abliterated models on 128 GB'),
      T.abliteratedModel,
    ],
  },
  'software/agent-harness': {
    related: ['software/function-calling', 'software/mcp', 'software/ai-workspace', 'software/agentic-tasks'],
    extra: [T.agents, T.agentWhere, T.agentMemory, T.toolDesign, T.agentCoding],
  },
  'software/ai-workspace': {
    related: ['software/agent-harness', 'software/mcp', 'software/agentic-tasks', 'software/structured-output'],
    extra: [T.agents, T.agentCoding, T.agentOpenCode, T.observability, T.routing],
  },
  'software/chat-template': {
    related: ['software/sampling-temperature', 'software/structured-output', 'software/reasoning', 'software/mtp'],
    extra: [T.routing, T.agentFunction, T.context, T.whyMoe],
  },
  'software/embeddings': {
    related: ['software/vector-database', 'software/reranker', 'software/rag', 'memory/context'],
    extra: [T.rag, T.ragEmbeddings, T.ragChunking, T.ragCitations],
  },
  'software/flash-attention': {
    related: ['memory/kv-cache', 'memory/paged-attention', 'memory/prefix-caching', 'memory/rope-yarn'],
    extra: [T.context, T.mFlash, T.roofline, LINK.engines],
  },
  'software/function-calling': {
    related: ['software/mcp', 'software/agentic-tasks', 'software/structured-output', 'software/agent-harness'],
    extra: [T.agentFunction, T.agentMcp, T.agents, T.agentCoding, T.toolDesign],
  },
  'software/mcp': {
    related: ['software/function-calling', 'software/agentic-tasks', 'software/agent-harness', 'operations/prompt-injection'],
    extra: [T.agentMcp, T.agentSecurity, T.agentCoding, T.opsSandbox, T.agents],
  },
  'software/mlx': {
    related: ['software/omlx', 'software/quantization', 'memory/kv-cache', 'memory/unified-memory'],
    extra: [T.engOmlx, T.devMacStudio, T.devMacStudio64, T.devMacBook, T.guideMac, T.models],
  },
  'software/ocr': {
    related: ['software/vision', 'software/embeddings', 'software/rag', 'software/vector-database'],
    extra: [T.ragPdf, T.rag, T.czechDocs, T.ragChunking],
  },
  'software/agent-orchestration': {
    related: ['software/agent-harness', 'software/agentic-tasks', 'software/function-calling', 'software/ai-workspace'],
    extra: [T.agents, T.agentWhere, T.routing, T.observability, T.backups],
  },
  'software/reasoning': {
    related: ['software/sampling-temperature', 'software/chat-template', 'software/mtp', 'software/structured-output'],
    extra: [T.models, T.mFlash, T.routing, T.context, T.agents],
  },
  'software/reranker': {
    related: ['software/embeddings', 'software/vector-database', 'software/rag', 'memory/context'],
    extra: [T.rag, T.ragCitations, T.ragEmbeddings, T.ragChunking],
  },
  'software/structured-output': {
    related: ['software/function-calling', 'software/sampling-temperature', 'software/reasoning', 'software/chat-template'],
    extra: [T.agentFunction, T.agents, T.routing, T.agentOpenCode],
  },
  'software/sampling-temperature': {
    related: ['software/reasoning', 'software/chat-template', 'software/structured-output', 'performance/decode'],
    extra: [T.models, T.faq, T.routing, T.agents],
  },
  'software/vector-database': {
    related: ['software/embeddings', 'software/reranker', 'software/rag', 'memory/paged-attention'],
    extra: [T.rag, T.ragEmbeddings, T.ragChunking, T.ragPermissions],
  },
  'software/basalt': {
    related: ['software/gufo', 'software/omlx', 'software/cuda', 'software/nvfp4'],
    extra: [T.engBasalt, T.devDgx, T.devRtxMini, T.devRtxMini64, T.guideRtx, T.guideDgx, T.rtxTopic, T.dgxTopic],
  },
  'software/gufo': {
    related: ['software/basalt', 'software/omlx', 'software/rocm', 'memory/gtt'],
    extra: [T.engGufo, T.devStrix, T.devStrix64, T.devGorgon, T.guideStrix, T.strixTopic],
  },
  'software/omlx': {
    related: ['software/mlx', 'software/basalt', 'software/gufo', 'software/quantization'],
    extra: [T.engOmlx, T.devMacStudio, T.devMacStudio64, T.devMacBook, T.devMacBook64, T.guideMac],
  },

  // memory
  'memory/context': {
    related: ['memory/kv-cache', 'memory/context-rot', 'memory/rope-yarn', 'memory/prefix-caching'],
    extra: [T.context, T.memory128, T.mFlash, T.models, T.guides],
  },
  'memory/kv-cache': {
    related: ['memory/context', 'memory/paged-attention', 'memory/prefix-caching', 'memory/unified-memory'],
    extra: [T.context, T.memory128, T.mFlash, T.mQwen4, T.dev64],
  },
  'memory/unified-memory': {
    related: ['memory/vram', 'performance/memory-bandwidth', 'memory/gtt', 'memory/kv-cache'],
    extra: [T.memory128, T.dev64, T.devCompare, T.devMacStudio, T.devDgx, T.devStrix],
  },
  'memory/vram': {
    related: ['memory/unified-memory', 'memory/gtt', 'memory/offload', 'memory/kv-cache'],
    extra: [T.memory128, T.dev64, T.devCompare, T.guides],
  },
  'memory/context-rot': {
    related: ['memory/context', 'memory/rope-yarn', 'software/chat-template', 'software/reasoning'],
    extra: [T.context, T.ragChunking, T.agentMemory, T.mFlash],
  },
  'memory/gtt': {
    related: ['memory/unified-memory', 'memory/vram', 'memory/offload', 'software/rocm'],
    extra: [T.devStrix, T.devStrix64, T.devGorgon, T.guideStrix, T.engGufo, T.strixTopic],
  },
  'memory/ngram-embeddings': {
    related: ['software/mtp', 'memory/kv-cache', 'memory/unified-memory', 'memory/offload'],
    extra: [T.mFlash, T.mQwen4, T.models, T.qwenTopic, T.memory128],
  },
  'memory/offload': {
    related: ['memory/vram', 'memory/unified-memory', 'memory/gtt', 'performance/parallelism'],
    extra: [T.memory128, T.dev64, T.models, T.guides, T.roofline],
  },
  'memory/paged-attention': {
    related: ['memory/kv-cache', 'memory/prefix-caching', 'software/flash-attention', 'performance/batch-size'],
    extra: [T.context, LINK.engines, T.opsApi, T.opsMonitoring],
  },
  'memory/prefix-caching': {
    related: ['memory/kv-cache', 'memory/paged-attention', 'software/flash-attention', 'performance/prefill'],
    extra: [T.context, T.rag, T.opsApi, LINK.engines],
  },
  'memory/rope-yarn': {
    related: ['memory/context', 'memory/context-rot', 'memory/kv-cache', 'software/flash-attention'],
    extra: [T.mFlash, T.mQwen378, T.qwenTopic, T.context, T.memory128],
  },

  // operations
  'operations/power-limit': {
    related: ['operations/throttling', 'performance/decode', 'performance/concurrency'],
    extra: [T.electricity, T.devRtxNote, T.devRtxNote64, T.devMacBook, T.guides],
  },
  'operations/throttling': {
    related: ['operations/power-limit', 'performance/decode', 'performance/tokens-per-second', 'performance/concurrency'],
    extra: [T.electricity, T.devRtxNote, T.devRtxNote64, T.devMacBook, T.devMacBook64, T.guideRtx],
  },
  'operations/prompt-injection': {
    related: ['software/mcp', 'software/agentic-tasks', 'software/function-calling', 'software/structured-output'],
    extra: [T.agentSecurity, T.opsSecurity, T.opsSandbox, T.ragPermissions, T.agents],
  },
};

export function dictionaryRelated(
  group: string,
  slug: string,
): { terms: RelatedLink[]; links: RelatedLink[] } {
  const spec = D[`${group}/${slug}`];
  if (!spec) {
    return {
      terms: [],
      links: [T.agents, T.context, T.models, T.devCompare],
    };
  }
  return {
    terms: spec.related.map(dictLink),
    links: spec.extra,
  };
}
