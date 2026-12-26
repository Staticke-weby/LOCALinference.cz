import { z } from 'zod';

// YAML může datum načíst jako Date; sjednotíme na ISO řetězec YYYY-MM-DD.
export const datum = z.preprocess((v) => {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return v;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'očekávám datum YYYY-MM-DD'));

const url = z.string().url('očekávám platnou URL');
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'id: malá písmena, číslice a pomlčky');

export const cena = z
  .object({
    usd: z.number().positive().optional(),
    od_usd: z.number().positive().optional(),
    do_usd: z.number().positive().optional(),
    overeno: datum,
    zdroj: url,
    poznamka: z.string().optional(),
  })
  .refine((v) => v.usd != null || (v.od_usd != null && v.do_usd != null), {
    message: 'cena musí mít usd, nebo od_usd + do_usd',
  })
  .refine((v) => v.od_usd == null || v.do_usd == null || v.od_usd <= v.do_usd, {
    message: 'od_usd musí být <= do_usd',
  });

export const zarizeni = z.object({
  id,
  nazev: z.string().min(2),
  vyrobce: z.string().min(1),
  kategorie: z.enum(['mini-pc', 'notebook', 'desktop', 'station']),
  stranka: z.string().optional(),
  pamet_gb: z.number().positive(),
  pamet_typ: z.string().min(1),
  bandwidth_gbs: z.number().positive(),
  bandwidth_pozn: z.string().optional(),
  cena: cena.optional(),
  cena_czk: z
    .object({
      od: z.number().positive(),
      do: z.number().positive().optional(),
      s_dph: z.boolean().default(true),
      overeno: datum,
      zdroj: url,
      poznamka: z.string().optional(),
    })
    .refine((v) => v.do == null || v.od <= v.do, { message: 'od musí být <= do' })
    .optional(),
  konfigurace: z
    .array(
      z.object({
        nazev: z.string().min(3),
        cena_czk_s_dph: z.number().positive(),
        dostupnost: z.string().min(1),
        objednaci_kod: z.string().min(1),
        overeno: datum,
      }),
    )
    .optional(),
  cpu: z.string().min(1),
  gpu: z.string().min(1),
  platforma: z.enum(['nvidia', 'amd-gfx1151', 'apple-silicon']),
  engine: z.enum(['basalt', 'halogen', 'omlx']),
  hw_skupina: z.string().min(1).optional(),
  hw_pozn: z.string().min(1).optional(),
  os: z.array(z.string().min(1)).min(1),
  software: z.array(z.string().min(1)).min(1),
  prikon_w: z.number().positive().nullable(),
  prikon_pozn: z.string().optional(),
  hmotnost_kg: z.number().positive().nullable(),
  prodejce: z.array(z.string().min(1)).default([]),
  silne: z.array(z.string().min(1)).default([]),
  slabe: z.array(z.string().min(1)).default([]),
  zdroje: z.array(url).min(1),
  overeno: datum,
});

export const dgxSparkOem = z
  .object({
    id,
    nazev: z.string().min(2),
    vyrobce: z.string().min(1),
    pamet_gb: z.number().positive(),
    uloziste_gb: z.number().positive(),
    cena_czk_s_dph: z.number().positive().nullable(),
    cena_czk_bez_dph: z.number().positive().nullable(),
      sleva_procent: z.number().min(0).max(100).nullable().optional(),
    dostupnost: z.string().min(1),
    prodejce: z.string().min(1),
    objednaci_kod: z.string().optional(),
    zdroj: url,
    overeno: datum,
    poznamka: z.string().optional(),
    titulek: z.string().optional(),
    description: z.string().optional(),
    popis: z.string().optional(),
    pro_koho: z.string().optional(),
    silne: z.array(z.string()).optional(),
    slabe: z.array(z.string()).optional(),
    kdy_ne: z.string().optional(),
  })
  .refine(
    (v) =>
      (v.cena_czk_s_dph == null && v.cena_czk_bez_dph == null) ||
      (v.cena_czk_s_dph != null && v.cena_czk_bez_dph != null && v.cena_czk_bez_dph < v.cena_czk_s_dph),
    { message: 'ceny musí být obě, nebo žádná; cena bez DPH musí být nižší než s DPH' },
  );

export const strixHaloOem = z
  .object({
    id,
    nazev: z.string().min(2),
    vyrobce: z.string().min(1),
    pamet_gb: z.number().positive(),
    uloziste_gb: z.number().positive(),
    cena_czk_s_dph: z.number().positive().nullable(),
    cena_czk_bez_dph: z.number().positive().nullable(),
    dostupnost: z.string().min(1),
    prodejce: z.string().min(1),
    objednaci_kod: z.string().optional(),
    zdroj: url,
    overeno: datum,
    poznamka: z.string().optional(),
    titulek: z.string().optional(),
    description: z.string().optional(),
    popis: z.string().optional(),
    pro_koho: z.string().optional(),
    silne: z.array(z.string()).optional(),
    slabe: z.array(z.string()).optional(),
    kdy_ne: z.string().optional(),
  })
  .refine(
    (v) =>
      (v.cena_czk_s_dph == null && v.cena_czk_bez_dph == null) ||
      (v.cena_czk_s_dph != null && v.cena_czk_bez_dph != null && v.cena_czk_bez_dph < v.cena_czk_s_dph),
    { message: 'ceny musí být obě, nebo žádná; cena bez DPH musí být nižší než s DPH' },
  );

export const rtxNotebookOem = strixHaloOem;

export const rtxMiniOem = strixHaloOem;

export const engineId = z.enum(['basalt', 'halogen', 'omlx']);

export const engineZaznam = z.object({
  id: engineId,
  nazev: z.string().min(2),
  platforma: z.enum(['nvidia', 'amd-gfx1151', 'apple-silicon']),
  licence: z.string().min(2),
  licence_url: url.optional(),
  verze: z.string().min(1),
  verze_vydano: datum.nullable().optional(),
  web: url,
  repo: url.optional(),
  dokumentace: url.optional(),
  stranka: z.string().min(1),
  poznamka: z.string().min(2),
  pozadavky: z.string().min(2).optional(),
  zdroje: z.array(url).min(1),
  overeno: datum,
});

export const balik = z.object({
  engine: engineId,
  nazev: z.string().min(1),
  format: z.string().min(1).optional(),
  vahy_gb: z.number().positive().nullable(),
  bpw: z.number().positive().nullable().optional(),
  min_ram_gb: z.number().positive().nullable().optional(),
  referencni: z.boolean().default(false),
  zdroj: url.optional(),
  poznamka: z.string().optional(),
});

export const podporaEnginu = z.object({
  ano: z.boolean(),
  balik: z.string().min(1).nullable().optional(),
  od_verze: z.string().min(1).nullable().optional(),
  poznamka: z.string().optional(),
});

export const model = z.object({
  id,
  nazev: z.string().min(2),
  vyrobce: z.string().min(1),
  verze: z.string().min(1),
  revize: z.string().nullable().optional(),
  architektura: z.enum(['MoE', 'dense']),
  parametry_celkem_b: z.number().positive(),
  parametry_aktivni_b: z.number().positive(),
  kontext: z.object({
    max: z.number().positive().nullable(),
    max_rozsireni: z.number().positive().nullable().optional(),
    doporuceny: z.number().positive().nullable(),
    poznamka: z.string().optional(),
  }),
  vision: z.boolean(),
  vision_projektor: z
    .object({
      nazev: z.string().min(1),
      velikost_gb: z.number().positive(),
      engine: z.string().min(1).nullable(),
      poznamka: z.string().optional(),
    })
    .optional(),
  modality: z.array(z.string().min(1)).min(1),
  licence: z.string().min(1),
  baliky: z.array(balik).min(1),
  podpora: z.object({
    basalt: podporaEnginu,
    halogen: podporaEnginu,
    omlx: podporaEnginu,
  }),
  role: z.enum(['minimum', 'legacy', 'vyssi', 'special']),
  stav: z.enum(['doporuceny', 'pod-hranici', 'jen-pro-velke', 'referencni']),
  stranka: z.string().optional(),
  zdroje: z.array(url).min(1),
  overeno: datum,
});

export const mereni = z.object({
  id,
  datum,
  zarizeni: id,
  model: id,
  model_verze: z.string().min(1),
  kvantizace: z.string().min(1),
  balik: z.string().min(1),
  engine: engineId,
  engine_verze: z.string().min(1),
  fixtura: z.enum(['kod', 'proza', 'konverzace', 'json', 'agregat', 'prefill', 'mix']),
  kontext: z.number().positive().nullable(),
  kontext_strop: z.number().positive().nullable(),
  ttft_ms: z.number().nonnegative().nullable(),
  prefill_toks: z.number().nonnegative().nullable(),
  decode_toks: z.number().nonnegative().nullable(),
  agregat_toks: z.number().nonnegative().nullable(),
  soubeznost: z.number().positive(),
  rozptyl: z
    .object({
      min: z.number().nonnegative(),
      max: z.number().nonnegative(),
      jine_zdroje: z.array(url).default([]),
    })
    .optional(),
  nastaveni: z
    .object({
      mtp: z.boolean().nullable().optional(),
      mtp_draft_tokens: z.number().nonnegative().nullable().optional(),
      kv_cache: z.string().nullable().optional(),
      flash_attention: z.boolean().nullable().optional(),
      chunked_prefill: z.boolean().nullable().optional(),
      teplota: z.number().nullable().optional(),
      power_limit_w: z.number().nullable().optional(),
    })
    .default({}),
  typ: z.enum(['namereno', 'vypocet']),
  mereno_kym: z.enum(['vyrobce', 'nezavisle', 'komunita']),
  duveryhodnost: z.enum(['vysoka', 'stredni', 'nizka']),
  normalizace: z.string().optional(),
  interpretace: z.string().optional(),
  zdroj: url,
  poznamka: z.string().optional(),
});

export const zdroj = z.object({
  id,
  nazev: z.string().min(2),
  url,
  typ: z.enum(['rss', 'github', 'hf', 'html', 'api']),
  co_sledujeme: z.array(z.string().min(1)).min(1),
  filtr: z.array(z.string().min(1)).optional(),
  frekvence: z.enum(['denne', 'tydne', 'mesicne', 'ctvrtletne']),
  priorita: z.enum(['vysoka', 'stredni', 'nizka']),
  duveryhodnost: z.enum(['vysoka', 'stredni', 'nizka']).optional(),
  kontrola: z.enum(['auto', 'manual']).default('auto'),
  posledni_kontrola: datum,
  stav: z.enum(['ok', 'novinka', 'chyba']),
  poznamka: z.string().optional(),
});

export const kurz = z.object({
  datum,
  usd_czk: z.number().positive(),
  eur_czk: z.number().positive(),
  usd_eur: z.number().positive(),
  zdroje: z.array(url).min(1),
  poznamka: z.string().optional(),
});

export const tema = z.object({
  id,
  nazev: z.string().min(2),
  hledany_vyraz: z.string().min(2),
  popis: z.string().min(10),
  priorita: z.enum(['vysoka', 'stredni', 'nizka']),
  stav: z.enum(['hotovo', 'rozpracovano', 'ceka-na-data']),
  stranky: z.array(z.string().min(1)).default([]),
  chybi: z.string().optional(),
  overeno: datum,
});

export const zmena = z.object({
  datum,
  typ: z.enum(['cena', 'model', 'mereni', 'zdroj', 'obsah', 'engine']),
  titulek: z.string().min(3),
  co_se_zmenilo: z.string().min(3),
  dotcene_stranky: z.array(z.string().min(1)).default([]),
  zdroj: url,
});


export const historieCen = z.object({
  id,
  zaznamy: z
    .array(
      z.object({
        datum,
        cena_czk_s_dph: z.number().positive(),
        dostupnost: z.string().optional(),
      }),
    )
    .min(1),
});


export const generativniModel = z.object({
  id,
  nazev: z.string().min(2),
  kategorie: z.enum([
    'obrazky',
    'uprava-obrazku',
    'video',
    'uprava-videa',
    'rozhybani',
    'audio',
    'preklady',
    '3d',
    'herni-prvky',
  ]),
  vyrobce: z.string().min(1),
  licence: z.string().min(2),
  komercni: z.enum(['ano', 'ne', 'podminky']),
  parametry_b: z.number().positive().nullable().optional(),
  naroky: z.string().min(2),
  runtime: z.array(z.string().min(1)).min(1),
  kvalita: z.string().min(5),
  rychlost: z.string().nullable().optional(),
  zdroj: url,
  overeno: datum,
});
