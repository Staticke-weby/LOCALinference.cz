# Plán: přechod webu na tři referenční enginy

> **Poznámka 27. 12. 2026:** dokument je historický plán z 26. 12. 2026; následně byl Halogen jako referenční engine pro AMD nahrazen Gufem (MIT). Aktuální pravidla jsou v `AGENTS.md` a datech.


*Připraveno 26. prosince 2026 · navazuje na [`overeni-nove-strategie.md`](overeni-nove-strategie.md)*

**Strategie:** jeden referenční engine na platformu — **Basalt** pro NVIDIA
(DGX Spark, RTX Spark mini a notebook), **Halogen** pro AMD gfx1151 (Strix
Halo, Gorgon Halo) a **oMLX** pro Apple Silicon (Mac Studio, MacBook Pro).
Ollama, LM Studio, vLLM, llama.cpp, TensorFold, SGLang a forky přestávají být
doporučovanou cestou i zdrojem čísel v katalogu. YouTube pipeline se ruší.

**Co z toho plyne pro web:**

- Každé zařízení má **jeden referenční engine** a k němu vázaná čísla.
- Každé měření je vázané na **verzi enginu, verzi/revizi modelu, balík a
  nastavení**; bez toho se do dat nepíše.
- Katalog zvládne **více modelů** (připraveno pro Qwen3.8 Flash Next a další,
  například Qwen4-35B-A3B), ne jen jediný model.
- Čísla z jednoho enginu se nesrovnávají s čísly jiného enginu v jedné
  tabulce; srovnávat lze jen v rámci platformy (stejný engine a nastavení)
  nebo výsledky „doporučené sestavy platformy“ s vysvětlením rozdílu.

---

## 0. Rozhodnutí

### Potvrzeno 26. 12. 2026

- **R1 — jen upstream Basalt.** Forky (SuperDistance, yanmindi,
  dingzhao100…) se do katalogu nepoužívají; případně zmínit jen jako jiný
  engine bez čísel. RTX Spark tak zůstává u Basaltu bez upstream čísel,
  dokud je komunita nedodá.
- **R2 — referenční balíky:**
  - **Basalt:** `NVFP4-DQ6_K` (výchozí) + `--kv int8`, výchozí drafter
    (MTP), thinking off.
  - **Halogen:** výchozí **v2** checkpoint (`qwen38-flash-next-v2.hgn` +
    ngram tabulka + drafter r2; cca 62,1 GiB váhy, 47,7 GiB ngram tabulka
    (paged), 1,39 GiB drafter; průměrně 4,16 bpw). `ht43` je jen opt-in
    paměťová varianta (~8 GiB méně, prefill o 6–10 % pomalejší), ne
    referenční.
  - **oMLX:** **`Qwen3.8-Flash-Next-oQ4e-mtp`** (`Jundot/…`) — výchozí a
    doporučená oQe přesnost v oMLX, standardní MLX formát (funguje i v
    mlx-lm/mlx-vlm), 4bit, 4,785 bpw včetně n-gram tabulky, 100,275 GiB
    (107,67 GB), aktuální převelený build z 19. 11. 2026. `oQ4h` je novější
    oQh trellis jen pro oMLX (stejná velikost, nižší KL, decode o několik %
    pomalejší) a `oQ5e` je vyšší kvalita (~5,5–5,7 bpw, větší) — oba se
    uvádějí jen jako alternativy, ne referenční.
- **R6 — Strix/Gorgon Halo a Windows:** referenční cesta je **nativní Linux
  + Halogen**; Halogen je jen Linux (WSL2 nepodporován). Windows cesta v
  referenční kvalitě neexistuje: komunitní llama.cpp/ROCm nebo Lemonade
  dávají na Strix Halo kolem 38 tok/s decode u Qwen3.8 FN (proti ~100 kód /
  70 próza u Halogenu) a vyžadují patche. Stránky Strix/Gorgon Halo budou
  říkat přímo: na maximum je potřeba nativní Linux + Halogen; na Windows je
  výkon výrazně nižší, a kdo Windows potřebuje, ať zváží jiný stroj.
  Windows variantu uvádět jen jako varování / „co je jinak“, ne doporučení.

### Potvrzeno a doplněno 26. 12. 2026

- **R3 — více modelů od začátku.** Katalog je od první migrace
  multi-modelový. První vlna = modely dostupné na všech třech enginech
  (Qwen3.8 Flash Next, Qwen4-35B-A3B, Qwen3.8-27B); další modely podle
  matice podpory enginů (§1.7). `modely.yaml` musí umět `podpora` engine ×
  model a `baliky` engine × balík hned v první migraci.
- **R4 — staré enginy jen jako výklad.** Ollama, LM Studio, vLLM, llama.cpp,
  SGLang, TensorFold a forky zůstávají nejvýš ve slovníku a ve vysvětlení
  „co je jinak / proč ne“, nikdy jako doporučení pro zařízení katalogu ani
  jako čísla v katalogu.
- **R5 — CZ a EN společně.** Shared schema a šablony se mění v obou mutacích
  ve stejné vlně; EN build se přidá do CI, aby se rozbití nepoznalo až po
  nasazení.

**Stav rozhodnutí:** R1–R6 potvrzeny (26. 12. 2026). Všechna pravidla jsou
zapsaná v `AGENTS.md` a `postup-objevovani.md`; migrace podle fází v §8.

---

## 1. Datová vrstva (`data/`)

### 1.1 Nový soubor `data/enginy.yaml`

Jeden záznam na referenční engine: id, název, platforma, popis, licence,
odkaz na stránku a zdroje, aktuální verze k datu, minimální požadavky,
poznámky. Navrhovaná pole:

```yaml
- id: basalt
  nazev: Basalt
  platforma: nvidia                 # nvidia | amd-gfx1151 | apple-silicon
  aplikace: [nvidia]                # která zařízení k němu patří
  licence: MIT
  licence_url: https://github.com/jesdga95/basalt/blob/main/LICENSE
  verze: "0.11.0"
  verze_vydano: 2026-12-23
  stranka: /enginy/basalt/
  web: https://basaltllm.com/
  repo: https://github.com/jesdga95/basalt
  poznamka: "Linux a Windows, x64 i Arm64 (DGX Spark, RTX Spark); NVFP4/GGUF balíky; vlastní benchmark basalt-bench."
  zdroje: [...]
  overeno: 2026-12-26
```

Podobně `halogen` (platforma `amd-gfx1151`, licence proprietární EULA, jen
Linux/gfx1151) a `omlx` (platforma `apple-silicon`, Apache-2.0, macOS 15+).

### 1.2 `data/zarizeni.yaml`

- Přidat pole **`platforma`** (`nvidia` / `amd-gfx1151` / `apple-silicon`)
  nebo přímo `engine: basalt|halogen|omlx` (jedno z toho; doporučuji obojí
  kvůli kontrole konzistence).
- Předělat pole **`software`**:
  - DGX Spark / RTX Spark: referenční engine **Basalt** + CUDA / OS; pryč
    vLLM, SGLang, llama.cpp, Ollama, LM Studio.
  - Strix Halo / Gorgon Halo: **Halogen** + ROCm/Linux; pryč llama.cpp,
    vLLM-ROCm, Vulkan jako doporučení.
  - Mac Studio / MacBook Pro: **oMLX** + MLX/macOS; pryč llama.cpp, Ollama,
    LM Studio.
- Doplnit `overeno` a případně `engine_poznamka` (Halogen jen Linux, UMA
  carve-out minimum, jádro se SVM; RTX Spark vyžaduje CUDA 13.4+ / R616).
- Zkontrolovat `silne` / `slabe`, zda nemluví o starých enginech.

### 1.3 `data/modely.yaml` — více modelů a balíky podle enginů

Přepsat schéma:

- model: `id`, `nazev`, `verze` / `revize` (u HF checkpointu hash revize),
  `vydano`, `architektura`, parametry, kontext, `vision`, `modality`,
  `licence`, `role`, `stav`, `stranka`, `zdroje`, `overeno`;
- nová sekce **`baliky`** (místo dnešních `kvantizace`): jeden záznam na
  engine × balík: `engine`, `nazev`, `verze`/`hash`, `vahy_gb`, `bpw`,
  `min_ram_gb`, `zdroj`, `poznamka`, `referencni: true/false`;
- nová sekce **`podpora`**: matice `basalt` / `halogen` / `omlx` → ano/ne,
  od které verze enginu, poznámka.

Obsah pro Qwen3.8 Flash Next hned teď:

| Platforma / engine | Referenční balík | Poznámka |
|---|---|---|
| Basalt (NVIDIA) | `Qwen3.8-Flash-Next` `NVFP4-DQ6_K` (výchozí) | případně `NVFP4-DQ8`; GGUF UD balíky jsou alternativy, ne referenční |
| Halogen (AMD) | výchozí `v2` checkpoint (`.hgn` + ngram + drafter) | `ht43` jako druhá varianta, ne referenční |
| oMLX (Mac) | referenční `oQ4e-mtp` (`Qwen3.8-Flash-Next-oQ4e-mtp`, 4,785 bpw, 100,3 GiB) | alternativy: `oQ4h` (trellis, jen oMLX, mírně pomalejší), `oQ5e` (vyšší kvalita a nároky) |

Druhá vlna modelů (po schválení): minimálně **Qwen4-35B-A3B** (Basalt,
Halogen i oMLX ho v prosinci 2026 podporují, vejde se na 128 GB) a případně
**Qwen3.8-27B** (dense; uvést jako alternativu s nižší souběžností). U
každého nového modelu nejdřív ověřit, na kterých platformách a v jakém balíku
opravdu běží, a založit položky do `chybi.yaml`.

### 1.4 `data/mereni.yaml` — nové schéma a výměna obsahu

- **Smazat 27 záznamů** z enginů mimo strategii (vLLM 10, llama.cpp 3 + 2
  forky, TensorFold 3, Gufo 3, Hermes 1, HIP EP 1, SparkLab 1, veloGB10 1,
  Strata 1, vLLM fork 1) a **3 staré záznamy oMLX** (v0.6.3rc3, oQ3, 30,6
  tok/s). Změny zapsat do `data/zmeny.yaml`.
- Nové povinné/volitelné fieldy:
  - `engine` jen `basalt | halogen | omlx` (nebo id z `enginy.yaml`),
  - `engine_verze` povinná u každého `typ: namereno` (dnes může být null),
  - `model` + `model_verze` (revize/hash nebo označení checkpointu),
  - `balik` (název balíku podle `modely.yaml`),
  - `fixtura` (`kod`, `proza`, `konverzace`, `json`, `agregat`, …) — aby
    Basaltův vážený decode nesplynul s prózou,
  - rozšířené `nastaveni`: `kv_cache`, `mtp`/`drafter`, `thinking`,
    `prompt_cache`, `max_tokens`, `power_limit_w`, `teplota`, `soubeznost`.
- Zavést **jednotnou matici metrik** pro každé zařízení × referenční model:
  decode 1 stream (kód, próza), prefill + TTFT na 8k / 32k / 128k, decode
  @32k/128k, agregát při 4 streamech, paměťový peak. Co chybí, jde do
  `chybi.yaml` jako mezera, ne dopočet „od oka“.
- První dávka dat k založení:
  - **Basalt / DGX Spark:** 5 komunitních běhů NVFP4 z 2.–23. 12. 2026
    (vážený decode 90,3–101,6; próza 58,9–62,7; konverzace 62,3–69,5;
    JSON 107,6–123,9; prefill 16k 2 433–2 663, 64k 2 552–2 900). Pozor:
    běhy jsou z v0.6.1/0.6.2, aktuální 0.11.0 je třeba přeměřit.
  - **Halogen / Strix Halo:** výrobcem publikované hodnoty 0.20.7 (kód 100,
    próza 70, prefill 1 983/1 876/1 796, agentní tah 2,1 s); ověřit na 0.24.2.
  - **Halogen / Gorgon Halo:** Petronella 0.20.7 (89,9 kód / 69,4 próza,
    4 streamy 115, 16 streamů 163, prefill 2 314 @9k / 2 257 @37k); mezera:
    nezávislé měření na 0.24.2.
  - **oMLX / M5 Max 40c 128 GB:** vybrané benchmarky omlx.ai (4bit + MTP) po
    zvolení referenčního balíku; staré oQ3 čísla nahradit.
  - **RTX Spark:** mezera P0 — v upstream Basaltu není žádný komunitní běh
    Qwen3.8 FN na N1X; čísla z forků nedávat do katalogu.

### 1.5 `data/zdroje.yaml` a `data/stav-zdroju.json`

- **Odstranit 7 YouTube zdrojů** (`recenze-youtube-*`) a jejich záznamy ve
  `stav-zdroju.json`.
- Přidat zdroje:
  - Basalt: docs/README, releases (GitHub), komunita `basaltllm.com/community`,
    HF balíky;
  - Halogen: repo/docs/performance, changelog/tagy (pozor: Halogen nemá
    GitHub Releases, jen tagy — hlídač musí umět `tags` nebo sledovat
    `CHANGELOG.md` přes HTML);
  - oMLX: releases/README, benchmark `omlx.ai/benchmarks/performance`.
- Odebrat zdroje, které sloužily jen starým měřením (recipes.vllm.ai,
  llamaperf, fóra s vLLM nightly apod.), pokud už nejsou citované jinde.
- Nastavit `kontrola` (`manual` jen kde to nejde jinak) a frekvenci.

### 1.6 `data/chybi.yaml`, `data/zmeny.yaml`, `data/temata.yaml`

- `chybi.yaml`: nová dávka **10 „Referenční enginy“**; otevřít P0/P1 mezery:
  1. Basalt 0.11 na DGX Spark (aktuální čísla),
  2. Basalt na RTX Spark mini/notebook (upstream chybí),
  3. Halogen 0.24.2 na Strix Halo (potvrdit čísla),
  4. Halogen 0.24.2 na Gorgon Halo nezávisle,
  5. oMLX: vybraný referenční balík a změřené matice metrik na M5 Max 128 GB,
  6. další modely: Qwen4-35B-A3B na všech platformách,
  7. chybějící TTFT / souběžnost / 128k kontext pro jednotlivé enginy.
  Staré mezery vázané na vLLM/GGUF/PLE a staré enginy uzavřít (`hotovo`
  s důvodem „převedeno na referenční enginy“ / „zrušeno“).
- `zmeny.yaml`: zapsat přechod na referenční enginy (nový typ `engine` nebo
  `obsah`), výmaz starých měření, výmaz YouTube, přidání enginů a modelů.
- `temata.yaml`: aktualizovat `stranky` u témat, přidat klíčové výrazy
  „Basalt“, „Halogen“, „oMLX“, „jak rychle běží Qwen3.8 na…“ apod.
- `zkusenosti.yaml`: ponechat recenze majitelů, ale odstranit z nich
  doporučení/čísla starých enginů, která nejsou v nové evidenci.
- `data/en/*` a `data/preklady.yaml`: doplnit překlady nových pojmů a stránek
  (až v EN fázi, ale schema změny se dotknou i EN loaderu).

### 1.7 Podpora modelů podle enginů (stav 26. 12. 2026)

Katalog bude víc modelů a stránky musí ukazovat **matici podpory** — na které
platformě model vůbec běží, v jakém balíku a od jaké verze enginu. Ověřeno
z dokumentace enginů:

| Model | Basalt (NVIDIA) | Halogen (AMD gfx1151) | oMLX (Mac) | Poznámka |
|---|---|---|---|---|
| Qwen3.8 Flash Next | ano, `NVFP4-DQ6_K` | ano, v2 (`ht43` opt-in) | ano, `oQ4e-mtp` | základní model, všude |
| Qwen4-35B-A3B | ano, `NVFP4` (dříve STQ) | ano, `ht4`/`ht5` (5bit od 0.24.0) | ano, `oQ4e-mtp` | rychlý MoE, vejde se s rezervou (oMLX ~22–40 GB) |
| Qwen3.8-27B | ano, `QUASAR-NVFP4` | ano, `ht4` (12,8 GiB) | ano, `oQ4e-mtp` (~16 GB) | dense; nižší souběžnost |
| Gemma 4 (26B A4B, 31B, 12B) | ano, `NVFP4-F8` | ne | ano (MLX/oQ) | Basalt + oMLX |
| Mistral 5 Nano | ano, `MXFP4` | ne | ano (MXFP4/oQ4e, ~55–58 GB) | Basalt + oMLX |
| Mistral 5 NemoChonk Nano/Flash | ne | ne | ano, `oQ4e-mtp` | jen oMLX |
| GLM-5.3-Flash | ano (GGUF převod) | ne | ano (`oQ`, Prefill Accelerator) | Basalt + oMLX |
| DeepSeek-V4.1-Flash | ano (`1017` UD-IQ1_M / STQ) | ne | ano (`oQ` 2.7h–4e) | velký; na 128 GB jen kompromisní kvant (omezení na 128 GB ověřit) |
| Inkling 2 Mini | ano, `NVFP4-MX8` | jen preview `0.20.7-inkling-preview` | ano (oQ/MLX, Prefill Accelerator) | Halogen preview není referenční |
| Muse Glimmer 1.5 30B | ano, `NVFP4` | ne | ano (oQ/MLX, DFlash) | Basalt + oMLX |
| Hy4-flash / Hy4.1-flash | ano, `NVFP4` | ne | ano (oQ) | Basalt + oMLX |
| ERNIE-5.5-Flash | ano, `MXFP4` | ne | ano (oQ) | Basalt + oMLX |
| Flint (RecursiveSI 40B) | ne | jen preview `0.21.0-flint-preview` | ano (oQ) | Halogen preview není referenční |
| Qwen3.6-35B-A3B | ano, deprecated/opt-in | ne | ano (MLX) | jen historie / varování, netlačit |
| MiniMax M3 | ne | ne | ano (MLX, vlastní jádra) | Mac jen |
| Qwen3.8-27B / ostatní MLX modely (Llama, Devstral, …) | ne | ne | dle mlx-lm/mlx-vlm | oMLX umí obecně cokoli z MLX ekosystému |

**Kdo má největší podporu nových modelů:**

- **Basalt** — nejširší kurátorovaný seznam mezi třemi (13 rodin s vlastními
  balíky a dokumentací; nové modely přidává rychle: Qwen4-35B-A3B, Qwen3.8-27B,
  Mistral 5 Nano, Muse Glimmer 1.5, GLM-5.3-Flash, Gemma 4, Inkling 2 Mini…).
  Na NVIDIA je to jasná první volba pro nové modely. Pozor: vydání mění
  výkon existujících modelů i o desítky procent — čísla jsou vázaná na verzi.
- **oMLX** — nejširší surová dostupnost: cokoli, co umí mlx-lm / mlx-vlm, plus
  vlastní oQ/oQe/oQh kvantizace libovolného modelu z BF16/FP8/MXFP8;
  komunitní konverze nových modelů vznikají během dní (Qwen4-35B-A3B, Mistral
  5 NemoChonk, MiniMax M3…). Ale kvalita a rychlost se u každého modelu liší;
  některé rodiny potřebují native kernels, bez nich padají na pomalou cestu.
- **Halogen** — nejužší: 3 hlavní modely (Qwen3.8 Flash Next, Qwen3.8-27B,
  Qwen4-35B-A3B) + 2 preview (Flint, Inkling 2 Mini). Každá rodina má vlastní
  jádra; nový model přibývá pomalu. Kde ale model podporuje, je na gfx1151
  zdaleka nejrychlejší (Qwen3.8 FN ~100/70 tok/s, Qwen4-35B-A3B ~161 tok/s
  single, 436 tok/s při 64 streamech).

**Pravidlo pro katalog:** model se zařadí, pokud ho podporuje alespoň jeden
referenční engine a vejde se na 128 GB zařízení s rozumným kontextem. Na
stránce modelu je vždy matice `Basalt / Halogen / oMLX` (ano/ne + balík +
minimální verze enginu); „ne“ se nezamlčuje. Srovnávací tabulky mezi
platformami se dělají jen pro modely dostupné na všech třech (nebo se výslovně
uvede, že na dané platformě neběží).

**První vlna modelových stránek:** Qwen3.8 Flash Next (základ), Qwen4-35B-A3B
(rychlý MoE), Qwen3.8-27B (dense kompromis). Druhá vlna podle zájmu: Gemma 4,
Mistral 5 Nano, GLM-5.3-Flash, Muse Glimmer 1.5, Inkling 2 Mini, DeepSeek
V4.1 Flash, Mistral 5 NemoChonk (Mac), MiniMax M3 (Mac).

**Monitoring nových modelů:**

- `hlidac` hlídá kromě vydání enginů i změny seznamů modelů (Basalt
  `docs/models/index.md`, oMLX oQ supported models / releases, Halogen README
  a changelog) a nové modely hlásí do reportu.
- `data/objevy.yaml` / `postup-objevovani.md`: kandidát na model → ověřit
  podporu ve třech enginech, fit na 128 GB, licenci, balíky → model page +
  `chybi.yaml` pro chybějící čísla.

---

## 2. Skripty, schéma a kontroly

### 2.1 `scripts/schema.mjs`

- Přidat schéma `engine` (`enginy.yaml`).
- Upravit `model`: `verze`, `revize`, `baliky`, `podpora`.
- Upravit `mereni`: `engine`/`engine_verze` povinné pro `namereno`,
  `model_verze`, `balik`, `fixtura`; `engine` mimo tři hodnoty odmítnout.
- Ze `zdroj.typ` odebrat `youtube`.
- Případně přidat `engine` do `zmena.typ`.

### 2.2 `scripts/kontrola-dat.mjs`

- Načíst a validovat `data/enginy.yaml`.
- Kontrola mapování **zařízení → platforma → referenční engine**: každé
  zařízení má platformu a engine, který k ní patří (NVIDIA → basalt, AMD →
  halogen, Apple → omlx).
- Kontrola měření: `engine` musí sedět na referenční engine zařízení; u
  `typ: namereno` musí být `engine_verze`, `model`, `balik` a zdroj; balík
  musí existovat v `modely.yaml` pro daný engine; model musí být označený
  jako podporovaný daným enginem.
- Varování: zařízení × referenční model bez jediného měření (odkaz do
  `chybi.yaml`); starý `engine_verze` u aktuálních čísel.
- Zrušit kontroly, které přestanou platit (pokud nějaké byly vázané na staré
  enginy).

### 2.3 `scripts/kontrola-obsahu.mjs`, `kontrola-odkazu.mjs`, `kontrola-prolinkovani.mjs`, `parita.mjs`

- `kontrola-obsahu.mjs`: odstranit vazby na video (pokud jsou), přidat
  varování na doporučení starých enginů v obsahových stránkách (alespoň
  kontrolní regex na vybrané stránky: `vLLM|llama\.cpp|Ollama|LM Studio|
  TensorFold|SGLang|Gufo|Strata|SparkLab|veloGB10|HIP EP`), mimo slovníkové
  výkladové stránky a výslovně označené „jiné možnosti“.
- `parita.mjs`: přidat mapování nové sekce `enginy` ↔ `engines` a slugů
  nových stránek (`basalt`, `halogen`, `omlx`), zkontrolovat, že CZ i EN
  mají všechny nové stránky.
- `kontrola-prolinkovani.mjs` + `astro.config.mjs` obou mutací: do
  `rehypeSlovnik` přidat termíny `Basalt`, `Halogen`, `oMLX` s odkazy na
  slovníková hesla; upravit seznam pojmů (Ollama/vLLM/llama.cpp nechat jako
  výkladové pojmy, ne doporučení).

### 2.4 `scripts/hlidac.mjs`, `kontrola-zdroju.mjs`, `scripts/objevy.mjs`

- `hlidac.mjs`: odstranit veškerý YouTube kód (`videaFile`, `VIDEA_HLAVICKA`,
  `parseYouTubeSearch`, `stariDnu`, `cerstve`, `zapisVidea`, větev
  `source.typ === 'youtube'`) a zápis `data/videa.yaml`.
- Přidat/watchovat vydání tří enginů:
  - Basalt: GitHub releases (existují),
  - oMLX: GitHub releases (existují),
  - Halogen: GitHub **tags** / `CHANGELOG.md` (releases API vrací prázdno).
- Report má nově upozorňovat na nové verze enginů a změny benchmark stránek
  (to je spouštěč reverifikace čísel, např. skokové změny výkonu mezi
  verzemi Basaltu — uživatel zmiňuje až ~40 %).
- `kontrola-zdroju.mjs`: zkontrolovat, že všechen `typ` je bez `youtube`.
- `objevy.mjs` / `postup-objevovani.md`: aktualizovat sledované zdroje
  (místo YouTube kanálů GitHub releases enginů, HF balíky, komunitní
  benchmarky) a filtr na modely (už není jediný model).

### 2.5 `package.json`, workflows, smazané soubory

- `package.json`: smazat `videa`, `videa:zapis`, `videa:hodnotit`,
  `check:videa`; `check` přepsat na `check:data && check:obsah &&
  check:chybi`.
- Smazat: `data/videa.yaml`, `videa.md`, `scripts/videa.mjs`,
  `scripts/videa-hodnotit.mjs`.
- `.github/workflows/hlidac.yml`: odstranit krok `npm run videa:hodnotit`
  a `data/videa.yaml` z `file_pattern`; aktualizovat komentář.
- `.github/workflows/kontrola.yml`: `npm run check` projde; zvážit přidání
  EN buildu a `check:odkazy:en` do CI (dnes se staví jen CZ), protože změny
  sdílených dat a schématu se EN dotknou.
- Týdenní OpenChamber task (mimo repo): odebrat krok `videa:hodnotit`
  z popisu/AGENTS.

---

## 3. Šablony, komponenty a navigace

### 3.1 Nové stránky

- `/enginy/` (CZ) / `/engines/` (EN): přehled tří referenčních enginů.
- `/enginy/basalt/`, `/enginy/halogen/`, `/enginy/omlx/` (EN obdoba):
  co engine je, pro která zařízení, licence, aktuální verze, instalační
  dokumentace, podporované modely/balíky, jak měří, odkaz na zdroje.
- `/slovnik/software/basalt/`, `halogen/`, `omlx/` (+ EN slovník): nová
  hesla; prolinkování z textů. Upravit hesla `vllm`, `llamacpp`, `ollama`,
  `mlx`, `omlx` (vysvětlit, že nejde o referenční engine, pokud ano).
- `modely/`: pokud bude víc modelů, přidat přehled `/modely/` (index) a
  stránky nových modelů (viz 4.2).

### 3.2 Existující komponenty

- `TabulkaMereni.astro`: nové sloupce/filtry pro engine + verzi, balík,
  fixturu, model; zobrazovat jen referenční engine (a jeho měření) nebo
  filtrovat; nesmí míchat enginy v jedné tabulce bez označení.
- `PrehledMereni.astro` (`/data/`): přidat filtr na model (více modelů),
  opravit seskupení podle zařízení × model; graf nesmí míchat různé enginy
  (nyní jedno číslo na zařízení); ukázat verzi enginu.
- `RychlaFakta.astro`: řádek „Software“ → „Referenční engine“ (název,
  verze, odkaz na `/enginy/…`), případně dodat „Balík“.
- Nové komponenty: karta enginu (`KartaEnginu.astro`), tabulka balíků
  modelu podle enginů, případně blok „Jaké číslo je co“.
- `TabulkaZarizeni.astro`, `TabulkaModeluEn.astro`,
  `TabulkaZarizeniEn.astro`, `TabulkaKonfiguraciEn.astro`,
  `TabulkaTemat.astro`, `RozcestnikZarizeni.astro` a další: doplnit
  engine/version do výstupů, kontrola null hodnot z nového schématu.
- **Odstranit**: `sites/cz/src/components/Videa.astro`,
  `sites/eu/src/components/VideaEn.astro`; z `sites/cz/src/lib/data.ts`
  a `sites/eu/src/lib/data.ts` odstranit `VideoZaznam`/`VideoZaznamEn` a
  funkce `getVideaVybrana`, `getVideaZarizeni`, `getVideaVybranaEn`.
- `sites/eu/src/pages/devices/[id].astro` a další EN stránky, které
  na video komponentu odkazují, upravit.
- `TabulkaMereni` / `data.ts`: nové typy pro `Engine`, `Balik`, rozšířené
  `Mereni` a `Model`; načítání `data/enginy.yaml`.

### 3.3 Navigace, SEO, popisy

- `sites/cz/astro.config.mjs`: do sidebaru přidat skupinu **Enginy**
  (`Přehled`, `Basalt`, `Halogen`, `oMLX`), upravit `description` webu
  (už ne „Qwen3.8 Flash Next“ jako jediný model), do `rehypeSlovnik` přidat
  termíny; zkontrolovat redirecty (odstraněné stránky datových karet?).
- `sites/eu/astro.config.mjs`: totéž v EN (sidebar, description, termíny).
- `sites/cz/src/pages/sitemap.xml.ts`: nové stránky se objeví automaticky,
  zkontrolovat.
- `/kde-koupit/` a právní stránky: beze změny (jen zkontrolovat zmínky
  o enginech).

---

## 4. Obsahová přestavba stránek

Pořadí: nejdřív návody, pak stránky zařízení, modelů a datové karty,
nakonec průřezová témata a metodika.

### 4.1 Stránky zařízení (`sites/cz/src/content/docs/zarizeni/`)

| Stránka | Co upravit |
|---|---|
| `dgx-spark.mdx` | Přepsat sekce „Co na DGX Spark poběží“ a „Jak rychle…“ na Basalt (Linux Arm64, verze, NVFP4 balík, kontekst 262k); nahradit konflikt vLLM madeye vs llama.cpp čísly Basaltu podle nové matice; smazat sekci a import `Videa`; aktualizovat Zdroje (Basalt docs/community, pryč vLLM/llama.cpp/veloGB10); `last_verified`. |
| `rtx-spark-mini.mdx` | Téměř celé přepsat z vLLM/llama.cpp/TensorFold na Basalt Windows Arm64 (CUDA 13.4+, R616, sm_121); uvést mezeru „žádný upstream komunitní běh“ a nedávat čísla forků jako Basalt; smazat Videa; nové zdroje. |
| `rtx-spark-notebook.mdx` | Totéž; zohlednit throttling/teplo notebooku a paměťový carve-out; pryč vLLM port a llama.cpp čísla; smazat Videa. |
| `strix-halo.mdx` | Přepsat na Halogen 0.24.2: nativní Linux, UMA carve-out minimum, jádro se SVM, gfx1151; čísla kód/próza/prefill/TTFT; výslovně „referenční cesta je Linux; na Windows výkon výrazně nižší (komunitní llama.cpp/Lemonade ~38 tok/s, není referenční), kdo Windows potřebuje, ať zváží jiný stroj“; smazat Videa; zdroje Halogen/Petronella. |
| `gorgon-halo.mdx` | Halogen (stejná gfx1151, 192 GB), stejná věta o Linux-only referenční cestě; nezávislý test Petronella; poznámka, že výrobce Gorgon Halo nejmenuje; smazat Videa. |
| `mac-studio.mdx` | oMLX 0.8.9, 4bit MTP (vybraný balík), nahradit staré oQ3 čísla; peak paměti a tightness na 128 GB; smazat Videa; zdroje omlx.ai. |
| `macbook-pro.mdx` | Totéž; doplnit tepelnou poznámku (throttling) a že čísla M5 Max 40c platí pro stejný čip; smazat Videa. |
| `srovnani.mdx` | Srovnávací matice musí ukazovat referenční engine per platforma + jeho čísla; poznámka, že jde o „doporučenou sestavu“, ne stejný software na různém železe; přidat Basalt/Halogen/oMLX. |
| `ai-boxy.mdx`, `ai-notebooky.mdx` | Aktualizovat výběrový text, doplnit engine; zkontrolovat, že nedoporučují Ollama/LM Studio/vLLM. |

Všechny stránky zařízení: aktualizovat `last_verified` na datum nových dat
(≥ datum `overeno` v `zarizeni.yaml`), zkontrolovat ceny (nedotčené), odkazy
na nové `/enginy/…` a křížové odkazy.

### 4.2 Stránky modelů (`sites/cz/src/content/docs/modely/`)

- `qwen3-8-flash-next.mdx`:
  - sekce „Software pro Qwen3.8 Flash Next: vLLM, llama.cpp, Ollama“ →
    tabulka **platforma → referenční engine → balík**;
  - sekce „Kolik paměti potřebuje“ → balíky tiga enginů (Basalt
    NVFP4-DQ6_K, Halogen v2/ht43, oMLX oQ4e/oQ4h/oQ5e) s velikostmi a
    minimálním zařízením;
  - sekce „Jak rychle běží“ → `TabulkaMereni` s novými daty;
  - přidat verzi/revizi modelu k datu a pravidlo, že čísla platí pro danou
    verzi modelu i enginu;
  - aktualizovat „Kudy dál“, Zdroje (Basalt docs/HF packs, Halogen docs,
    oMLX benchmarks).
- `qwen3-8-flash-next-abliterated.mdx`: rozhodnout, zda a v jakých balících
  ji referenční enginy podporují; pokud ne, přesunout do stavu draft /
  vysvětlit stav; pokud ano, přepsat na referenční enginy a doplnit zdroje.
  (Dnes pracuje s vLLM/llama.cpp/PLE.)
- `proc-moe.mdx`: aktualizovat příklady a čísla na referenční enginy a
  aktuálníměření; vysvětlení MoE zůstává.
- **Stránky modelů první vlny (potvrzeno R3):** `qwen4-35b-a3b.mdx`,
  `qwen3-8-27b.mdx`; `/modely/index.mdx` jako rozcestník modelů.
  Každá stránka: specifikace, balíky per engine, tabulka měření, „kde se
  vyplatí / nestačí“, matice podpory Basalt/Halogen/oMLX, zdroje, datum.
- **Druhá vlna modelů** (podle §1.7 a poptávky): Gemma 4, Mistral 5 Nano,
  GLM-5.3-Flash, Muse Glimmer 1.5, Inkling 2 Mini, DeepSeek V4.1 Flash,
  Mistral 5 NemoChonk, MiniMax M3…
- Datové karty `/data/`: `data/index.mdx` upravit na filtr modelů;
  `data/qwen3-8-flash-next-strix-halo.mdx` přepsat na Halogen (nebo
  nahradit novou datovou kartou podle referenčního enginu).

### 4.3 Návody (`sites/cz/src/content/docs/navody/`)

Přepsat kompletně na tři enginy, každý příkaz se zdrojem z oficiální
dokumentace:

- `navody/index.mdx`: přehled „první spuštění“ pro tři platformy.
- `navody/dgx-spark.mdx`: Basalt Linux Arm64 — release archive,
  `uv sync`, `basalt doctor`, stažení `Qwen3.8-Flash-Next` balíku,
  `basalt_config.json`, `basalt serve`, test API, napojení klienta.
- `navody/rtx-spark.mdx`: Basalt Windows Arm64 — CUDA 13.4+, R616+ ovladač,
  `windows-arm64` archiv, cuBLAS 13 DLL, `basalt doctor`, config, firewall,
  poznámka, že kvalita na Windows není změřená.
- `navody/strix-halo.mdx`: Halogen — BIOS UMA carve-out minimum, kontrola
  jádra/SVM/gfx1151, `podman run` s obrazem `0.24.2`, stažení vah (~113 GiB),
  `:8731`, API klíč, souběžnost (KV pool/slots), troublshooting (GTT,
  pin guard, UMA), poznámka jen Linux (ne Windows/WSL2).
- `navody/mac.mdx`: oMLX 0.8.9 — DMG/Homebrew, model dir, stažení
  Qwen3.8 Flash Next 4bit+MTP, admin/API na `:8000`, nastavení paměti,
  turboquant KV, připojení klienta.
- Všechny návody: aktualizovat sekci „Když to nefunguje“ (engine-specifické
  příznaky), Zdroje (oficiální dokumentace enginů), `last_verified`.
- Zkontrolovat EN protějšky v `sites/eu/src/content/docs/guides/`.

### 4.4 Průřezová témata a další stránky

Projít a aktualizovat stránky, které dnes zmiňují staré enginy nebo jediný
model (orientační seznam z grepu; čísla = výskyty na stránce):

| Stránka | Proč |
|---|---|
| `temata/rtx-spark.mdx` (22×), `temata/dgx-spark.mdx` (14×), `temata/strix-halo.mdx` (10×) | celé sekce o vLLM/llama.cpp/Ollama → přepsat na referenční engin |
| `temata/qwen3-8-flash-next.mdx` (14×) | modelový přehled, prahy, čísla → nové balíky a měření |
| `temata/lokalni-ai-na-windows-11.mdx` | dnes Ollama/WSL2/vLLM; přepsat na Basalt Windows + Halogen nejde |
| `temata/kvantizace-v-praxi.mdx` (6×) | kvantizace podle nových balíků (NVFP4, .hgn ht4, MLX oQ4e/oQ4h) |
| `temata/128gb-unified-memory.mdx`, `temata/elektrina-hluk-teplo.mdx` | doplnit referenční enginy, čísla podle nových měření |
| `temata/provoz/*` (`api-server`, `aktualizace`, `monitoring`, `reseni-problemu`, `bezpecnost-provozu`, …) | API a správa podle Basalt/Halogen/oMLX (porty, API klíče, logy, updaty); obecné principy nechat |
| `temata/agenti/*` | zkontrolovat příklady lokálních endpointů (porty, OpenAI/Anthropic API), nejspíš drobné úpravy |
| `temata/abliterace/*` | vázáno na staré balíky (NVFP4/GGUF/PLE); buď převést na referenční enginy, nebo přeznačit jako vysvětlení bez čísel; prověřit |
| `vyber/rozpocet.mdx`, `vyber/bezpecna-volba.mdx`, `vyber/kolik-uzivatelu.mdx`, `vyber/stolni-vs-notebook.mdx` | doporučení a čísla podle referenčních enginů |
| `zaciname/prostredi.mdx`, `zaciname/faq.mdx`, `zaciname/jak-to-funguje.md`, `zaciname/jak-cteme-data.md` | instalace a vysvětlení runtime; nejdřív Basalt/Halogen/oMLX, ne vLLM/llama.cpp/Ollama |
| `rychlost/roofline.md`, `rychlost/kalkulacka.mdx` | zkontrolovat vzorce a hardcoded čísla; kalkulačka bere data z `mereni.yaml`? přizpůsobit |
| `zdroje/mereni.mdx`, `zdroje/zdroje.mdx`, `zdroje/co-nevime.md`, `zdroje/novinky.mdx` | tabulky měření/zdrojů z nových dat; seznam mezer; changelog |
| `o-webu/metodika.mdx`, `o-webu/jak-piseme.md`, `o-webu/pravni.md` | metodika: tři referenční enginy, vázání na verze, „doporučená sestava platformy“ místo srovnání enginů |
| `slovnik/software/*` (vllm, llamacpp, ollama, mlx, gguf, nvfp4, …) | novelizovat výklad; přidat Basalt/Halogen/oMLX; upravit `slovnik/index.mdx` |
| `generovani/*` | mimo LLM enginy, ale zkontrolovat zmínky o Ollama/vLLM v receptech; video generování obsahově zůstává |
| `kde-koupit/index.mdx` | jen kontrola, Alza pravidla beze změny |

Mechanická akce: spustit grep na `vLLM|llama\.cpp|Ollama|LM Studio|
SGLang|TensorFold|Gufo|Strata|veloGB10|SparkLab|HIP EP|llamaperf` a rozhodnout
každý výskyt: přepsat / přesunout do výkladu / nechat (generování, historie).
Dnes: 92 CZ stránek zmiňuje vLLM, 71 llama.cpp (39 EN stránek jedno z toho).

### 4.5 Sloveník a automatické prolinkování

- Přidat hesla Basalt, Halogen, oMLX (skupina Software a runtime).
- Upravit hesla `vllm.mdx`, `llamacpp.mdx`, `ollama.mdx`, `mlx.mdx`:
  vysvětlení „co to je“ a „proč to není referenční engine na webu“.
- V `astro.config.mjs` (CZ i EN) přidat regex termíny; ověřit, že se
  neprolinkují slova v nevhodných kontextech (např. „Basalt“ je i hornina;
  použít kontext nebo první výskyt – plugin prolinkuje první výskyt na
  stránce, což je obvykle v pořádku).

---

## 5. Odstranění YouTube pipeline — kontrolní seznam

- [ ] Smazat `data/videa.yaml` (429 záznamů, 385 kB) a `videa.md`.
- [ ] Smazat `scripts/videa.mjs`, `scripts/videa-hodnotit.mjs`.
- [ ] Z `package.json` odebrat `videa`, `videa:zapis`, `videa:hodnotit`,
      `check:videa`; upravit `check`.
- [ ] `scripts/schema.mjs`: odebrat `youtube` z `zdroj.typ`.
- [ ] `scripts/hlidac.mjs`: odstranit YouTube parsování a zápis `videa.yaml`.
- [ ] `data/zdroje.yaml`: odebrat 7 zdrojů `recenze-youtube-*`; vyčistit
      `data/stav-zdroju.json`.
- [ ] `.github/workflows/hlidac.yml`: odebrat krok `videa:hodnotit` a
      `data/videa.yaml` z auto-commitu; upravit komentář.
- [ ] Smazat `sites/cz/src/components/Videa.astro` a importy/sekce na
      7 stránkách zařízení (`dgx-spark`, `rtx-spark-mini`,
      `rtx-spark-notebook`, `strix-halo`, `gorgon-halo`, `mac-studio`,
      `macbook-pro`).
- [ ] Smazat `sites/eu/src/components/VideaEn.astro` a jeho použití v EN
      stránkách.
- [ ] Z `lib/data.ts` obou mutací odstranit video typy a `getVidea*`.
- [ ] `AGENTS.md`: odstranit pravidla o YouTube (sekce 3.1, 3.2 a další),
      upravit týdenní běh hlídače; upravit `postup-objevovani.md`, pokud
      zmiňuje YouTube.
- [ ] Finální grep `videa|youtube|YouTube` v `scripts/`, `sites/` (mimo
      obsah o generování videa a slovník) a `npm run check`.

---

## 6. EN mutace (`sites/eu/`)

EN je samostatný Astro web se sdílenými daty. Musí se upravit ve stejné
vlně jako CZ, jinak build spadne na změně schématu:

- `sites/eu/src/lib/data.ts`: nové typy a funkce pro `enginy`, více modelů,
  měření; odstranit video funkce.
- `sites/eu/src/components/`: `TabulkaModeluEn.astro`,
  `TabulkaZarizeniEn.astro`, `TabulkaKonfiguraciEn.astro`, `ZkusenostiEn.astro`,
  `SeznamTematEn.astro`; smazat `VideaEn.astro`.
- `sites/eu/src/pages/devices/[id].astro` a další stránky: úprava polí a
  nových komponent.
- Obsah EN: `guides/dgx-spark.mdx`, `guides/rtx-spark.mdx`,
  `guides/strix-halo.mdx`, `guides/mac.mdx`, `devices/*`, `models/*`,
  `topics/*` (39 stránek zmiňuje vLLM/llama.cpp), `sources/*`, `about/*`,
  `getting-started/*`, `speed/*`, `data/*`.
- `sites/eu/astro.config.mjs`: sidebar s `Engines`, description, rehype
  termíny.
- `data/en/*` a `data/preklady.yaml`: aktualizovat překladové slovníky
  (nové pojmy, odstraněné video pojmy).
- Do CI přidat EN build a `check:odkazy:en` (nyní se v `kontrola.yml`
  staví jen CZ).

---

## 7. Měření a evidence — co dodat jako první

Do doby, než budou čísla v `mereni.yaml`, nesmí stránky stará čísla
vydávat za referenční. Postup:

1. Referenční balíky jsou zvolené (R2 v §0); zapsat je do `modely.yaml`.
2. Zapsat existující veřejná čísla s přesnou verzí enginu, datem a zdrojem
   (Basalt komunitní běhy, Halogen vendor dokumentace, Petronella, oMLX
   benchmarky); kde nesedí verze nebo chybí fixtura, uvést v `normalizace`
   / `poznamka` a založit mezeru.
3. Označit **spouštěče reverifikace**: nový release Basalt / Halogen / oMLX
   nebo nová revize modelu → zkontrolovat, zda se změnila čísla (Basalt
   mezi verzemi mění výkon modelů i o desítky procent); pokud ano, aktualizovat
   záznamy, `overeno` a changelog.
4. U chybějících čísel použít `[DOPLNIT]` / mezeru v `chybi.yaml`; nikdy
   nedoplňovat odhadem.
5. Dohlédnout, že u každého čísla je `mereno_kym` (vyrobce / nezavisle /
   komunita), `duveryhodnost`, `zdroj` a datum.
6. Zvážit, zda do budoucna nepřidat i vlastní `basalt-bench --community`
   vložení (pokud bude hardware po ruce) — web dnes vlastní měření nedělá;
   i komunitní běh je potřeba označit jako komunita, ne „naše měření“.

---

## 8. Pořadí prací (fáze)

| Fáze | Co | Výstup / závislost |
|---|---|---|
| 0 | ~~Potvrdit R1–R6~~ hotovo 26. 12. 2026: R1–R6 zapsány v `AGENTS.md` a `postup-objevovani.md` | odblokuje schéma |
| 1 | Odstranit YouTube pipeline (sekce 5) | nezávislé, rychlé, zjednoduší repo |
| 2 | `data/enginy.yaml` + nové schéma + `kontrola-dat`/`schema` úpravy + `zdroje.yaml` a `hlidac` na vydání enginů | datová kostra |
| 3 | `modely.yaml` (3 modely první vlny: Qwen3.8 Flash Next, Qwen4-35B-A3B, Qwen3.8-27B; balíky, podpora, verze) a `mereni.yaml` (výmaz starých, první dávka referenčních čísel) + `chybi.yaml`/`zmeny.yaml` | data |
| 4 | `lib/data.ts` a komponenty CZ + EN (obě mutace společně) + nové stránky `/enginy/` a slovníková hesla + navigace | web se strukturou |
| 5 | Návody (4× CZ, 4× EN) na Basalt / Halogen / oMLX | obsah |
| 6 | Stránky zařízení (7 + kategorie + srovnání), modelové stránky první vlny (Qwen3.8 Flash Next, Qwen4-35B-A3B, Qwen3.8-27B) s maticí podpory, datové karty | obsah |
| 7 | Průřezová témata, metodika, slovník, zdroje, audit starých zmínek enginů | obsah |
| 8 | Druhá vlna modelů: Gemma 4, Mistral 5 Nano, GLM-5.3-Flash, Muse Glimmer 1.5, Inkling 2 Mini, DeepSeek V4.1 Flash, Mistral 5 NemoChonk, MiniMax M3… + jejich měření a stránky | rozšíření katalogu |
| 9 | Finální kontroly: `npm run check`, CZ i EN build, `check:odkazy`, `check:prolinkovani:strict`, grep audit, CI zelené | nasazení |

Každá fáze končí stejným buildem a kontrolami, ne až na konci. Stará data
a obsah nemažeme dřív, než jsou připraveny náhrady v datech (jinak web
zůstane bez čísel; uvědomit si, že po výmazu 27/30 měření bude katalog
dočasně téměř bez čísel — je lepší nejdřív zapsat nová data a pak mazat).

---

## 9. Akceptační kritéria

- [ ] V `data/mereni.yaml` nejsou žádné záznamy s enginy mimo
      basalt / halogen / omlx; každý `typ: namereno` má `engine_verze`,
      `model` (+ verzi/revizi), `balik`, zdroj a datum.
- [ ] `data/enginy.yaml` existuje a `check:data` ověří mapování zařízení →
      referenční engine; žádné zařízení nemá měření jiného enginu.
- [ ] Každá stránka zařízení má **jeden referenční engine** s odkazem,
      verzi a čísly z něj; RTX Spark má mezeru u upstream Basaltu výslovně
      označenou.
- [ ] `data/modely.yaml` zvládne více modelů a balíky per engine × platforma;
      Qwen3.8 Flash Next má referenční balíky tří enginů; existují stránky
      minimálně pro Qwen3.8 Flash Next, Qwen4-35B-A3B a Qwen3.8-27B s maticí
      podpory Basalt / Halogen / oMLX; u nepodporovaných kombinací je „ne“.
- [ ] `data/zdroje.yaml` neobsahuje `typ: youtube`; `hlidac` sleduje vydání
      Basaltu, Halogenu a oMLX a nové modely ve jejich seznamech.
- [ ] Žádné `data/videa.yaml`, `scripts/videa*.mjs`, `Videa*.astro`,
      `check:videa`, YouTube komponenty na stránkách; `videa.md` smazán.
- [ ] Texty nikde nedoporučují Ollama, LM Studio, vLLM, llama.cpp ani forky
      jako referenční cestu (výjimky jsou jen ve slovníku / výslovně
      označené jako „jiný engine / co to je“).
- [ ] Všechny čtyři návody (DGX Spark, RTX Spark, Strix/Gorgon Halo, Mac)
      vedou na referenční engine a jejich příkazy mají oficiální zdroj;
      `last_verified` odpovídá datu kontroly.
- [ ] CZ i EN build projde; `check:odkazy` a `check:prolinkovani:strict`
      bez chyb; `check:data`, `check:obsah`, `check:chybi` bez chyb.
- [ ] `AGENTS.md` a `postup-objevovani.md` popisují nová pravidla (tři
      enginy, více modelů, vázání na verze, bez YouTube).

---

## 10. Poznámky a rizika

- **Dočasný pokles obsahu:** po výmazu starých měření zůstane jen 3 staré
  oMLX záznamy; nová data se musí zapsat dřív nebo ve stejném commitu.
- **Halogen jen Linux + proprietární EULA:** u Strix/Gorgon Halo to mění
  doporučení pro uživatele Windows; dát jasně najevo na stránkách zařízení
  i v návodech.
- **RTX Spark bez upstream čísel:** do doby, než je Basalt community dodá,
  nesmí stránky tvrdit výkon; lze ukázat jen dokumentovanou podporu a
  oficiální poznámky (Windows kvalita neměřená).
- **Verze enginů mění čísla:** Basalt mezi verzemi mění výkon modelů
  výrazně; jakékoli číslo bez `engine_verze` je po přechodu nepoužitelné.
  Hlídač vydání je proto součást strategie, ne volitelný doplněk.
- **Více modelů = více práce s ověřováním:** každý nový model potřebuje
  model card, licenci, balíky pro jednotlivé enginy, ověření, že se vejde
  na 128 GB s KV cache, a vlastní stránku; nezavádět je hromadně bez dat.
  Podpora se navíc liší verzí enginu (Halogen: Qwen4-35B-A3B ht5 až od
  0.24.0, vision od 0.22.2; oMLX oQ4h až od 0.8.6rc2) — do `podpora` patří
  i minimální verze a datum ověření.
- **EN mutace:** change schema shared data ovlivní oba weby; měnit ve
  stejném PR / stejné vlně a přidat EN build do CI.
