# Ověření nové strategie: tři referenční enginy

> **Poznámka 27. 12. 2026:** dokument je historický plán z 26. 12. 2026; následně byl Halogen jako referenční engine pro AMD nahrazen Gufem (MIT). Aktuální pravidla jsou v `AGENTS.md` a datech.


*Ověřeno 26. prosince 2026 · pracovní dokument, data webu zatím neměněna*

Navrhovaná strategie: **jeden referenční engine na platformu** — **Basalt** pro
NVIDIA (DGX Spark, RTX Spark), **Halogen** pro AMD Strix Halo (a Gorgon Halo),
**oMLX** pro Mac (Apple Silicon). Místo míchání vLLM, llama.cpp, TensorFoldu,
Strata, Gufa, SparkLabu a dalších enginů a forků. Cílem je srovnatelnost čísel
a zvládnutí změn modelů v čase.

---

## 1. Verdikt

**Strategie je technicky životaschopná a pokrývá všech 7 zařízení katalogu.**
Všechny tři enginy existují, aktivně se vyvíjejí (verze z prosince 2026), skutečně
provozují Qwen3.8 Flash Next na cílové platformě a mají veřejná měření pro
alespoň jeden stroj katalogové třídy.

**Není ale automatická záruka srovnatelnosti.** „Jeden engine na platformu“
odstraní jen jeden druh šumu (výběr enginu). Čísla napříč platformami zůstanou
ovlivněná kvantizací, nastavením enginu, testovacím promptem a verzí. Aby
strategie dala „zaručený výsledek“, je potřeba k ní přidat:

1. **pevnou referenční konfiguraci** pro každou platformu (engine + verze +
   balík vah + KV cache + drafter + kontext + teplota / thinking off),
2. **jednotnou matici metrik** (stejné úlohy a délky kontextu, ne headline
   číslo enginu),
3. **pravidlo pro zdroje** (výrobce / komunita / nezávislý test, datum, verze).

Dvě místa jsou dnes doložená slabě a musí se řešit vědomě:

- **RTX Spark (mini i notebook) s Basaltem:** upstream Basalt je od 0.7.2
  oficiálně podporuje (Windows on Arm64, sm_121), ale v upstream repozitáři
  **není žádný komunitní běh Qwen3.8 Flash Next na N1X** (stav 26. 12. 2026)
  a správci sami píšou, že kvalita na Windows není změřená a headline čísla
  pro Windows nejsou. Čísla existují jen z forků (SuperDistance a další), což
  je jiný engine, než který strategie jmenuje.
- **Stávající data webu jsou postavená na jiných enginech.** Z 30 záznamů
  měření jsou 3 z oMLX, 0 z Basaltu a 0 z Halogenu; zbylých 27 je z vLLM,
  llama.cpp, TensorFoldu, Gufa, Strata, SparkLabu, HIP EP, veloGB10 atd.
  Přechod tedy znamená datovou i textovou přestavbu, ne jen změnu štítku.

YouTube část je naopak možné vypustit bez náhrady — v datech je 429 záznamů
fronty, 7 YouTube zdrojů a pipeline se obsluhuje na sedmi stránkách zařízení.

---

## 2. Pokrytí platform a stav ověření

| Zařízení v katalogu | Engine | Verze (26. 12. 2026) | Licence | Stav ověření | Hlavní výhrada |
|---|---|---|---|---|---|
| DGX Spark (GB10) | **Basalt** | 0.11.0 (23. 12. 2026) | MIT | Ověřeno: 5 upstream komunitních běhů Qwen3.8 FN (NVFP4, int8 KV) | Běhy jsou z 2.–23. 12. 2026 (část z v0.6.1/0.6.2), aktuální 0.11.0 je třeba přeměřit |
| RTX Spark mini + notebook (N1X) | **Basalt** | 0.11.0 | MIT | Podporováno dokumentací (Arm64 Windows od 0.7.2), **bez upstream měření Qwen3.8 FN** | Chybí komunitní běh; kvalita na Windows neměřená; jen forky |
| Strix Halo 128 GB (gfx1151) | **Halogen** | 0.24.2 | proprietární EULA (zdarma, bez zdrojáků) | Ověřeno: výrobcem publikované měření výchozí konfigurace | Jen Linux nativně (ne WSL2, ne Windows), jen gfx1151, BIOS a jádro s SVM |
| Gorgon Halo 192 GB (gfx1151) | **Halogen** | 0.24.2 | proprietární EULA | Nepřímo ověřeno: nezávislý test Petronella (halogen 0.20.7, 21. 11. 2026) | Výrobce Gorgon Halo nejmenuje, jen gfx1151; potvrdit na 0.24.2 |
| Mac Studio 128 GB (M5 Max) | **oMLX** | 0.8.9 (23. 12. 2026) | Apache-2.0 | Ověřeno: komunitní benchmarky oMLX (M5 Max 40c, 128 GB, 4bit + MTP) | Bez pevně zvoleného balíku a nastavení se čísla hýbou 60–113 tok/s |
| MacBook Pro 128 GB (M5 Max) | **oMLX** | 0.8.9 | Apache-2.0 | Stejný čip a paměť jako Mac Studio; čísla se přenášejí | Tepelný throttling notebooku řešit v interpretaci, ne v měření |

Všechny tři enginy navíc už dnes podporují i další Qwen modely (Basalt
Qwen4-35B-A3B, Qwen3.8-27B, DeepSeek ad.; Halogen Qwen4-35B-A3B, Qwen3.8-27B;
oMLX Qwen4, Qwen3.8-27B, mnoho MLX modelů), takže změna modelu v čase nemusí
znamenat okamžitou výměnu enginu. **Halogen je ale svázaný s jedním GPU a
rodinou modelů** (jádra psaná pro daný model), takže u něj změna modelu může
zpozdit pokrytí AMD platformy.

---

## 3. Doložená čísla (orientační, k 26. 12. 2026)

### Basalt — DGX Spark, Qwen3.8 Flash Next, NVFP4, int8 KV

Upstream komunitní běhy (`basalt-bench --community`, preset `community-1`),
DGX Spark GB10, 122 GiB unified, Linux, 140 W SoC:

| Metrika | Rozsah 5 běhů (NVFP4) | Poznámka |
|---|---:|---|
| Decode vážený (conv + struct + prose) | 90,3–101,6 tok/s | jejich headline, **není to próza** |
| Decode próza | 58,9–62,7 tok/s | srovnatelné s jinými platformami |
| Decode konverzace | 62,3–69,5 tok/s | |
| Decode strukturovaný výstup (JSON) | 107,6–123,9 tok/s | MTP slaví na předvídatelném textu |
| Prefill 16k / 64k | 2 433–2 663 / 2 552–2 900 tok/s | cold, int8 KV |
| Datum běhů | 2.–23. 12. 2026 | část z v0.6.1/0.6.2 |

Vyšší decode dá jiný balík (IQ1_S 121,5 váženě; IQ2_XS 103,5), ale to je jiná
kvantizace, ne lepší engine. **Pro srovnání používat prózu/kód/konverzaci
zvlášť, ne vážený průměr.**

### Halogen — Strix Halo 128 GB, výchozí konfigurace

Výrobcem publikovaná měření (default image, v2 checkpoint, prompt cache on,
greedy, thinking off, ~85 W sustained):

| Metrika | Hodnota | Poznámka |
|---|---:|---|
| Decode kód / próza | 100 / 70 tok/s | 0.20.7; v0.22.0 potvrzeno beze změny kvality i rychlosti |
| Prefill 8k / 32k / 131k | 1 983 / 1 876 / 1 796 tok/s | cold, `sweep` |
| Agentní tah (kontext 30–96k) | medián 2,1 s, první token 1,2 s | 0.20.7 |
| 4 souběžné streamy, kód | ~113 tok/s celkem (0.20.6) | konzervativnější čísla než součet 4× |
| Kontext | nativně 262 144, 1M opt-in | 1M je jiná konfigurace (YaRN), ne default |

Nezávislý test na Gorgon Halo 192 GB (Petronella, halogen 0.20.7, 21. 11. 2026,
1 stream): 89,9 kód / 69,4 próza, 4 streamy 115 tok/s celkem, 16 streamů
163 tok/s, prefill 2 314 tok/s @ 9k a 2 257 @ 37k.

### oMLX — M5 Max 40c, 128 GB, Qwen3.8 Flash Next 4bit + MTP

Komunitní benchmarky omlx.ai/benchmarks (různé balíky oQ4e / oQ4h / oQ5e,
různé verze 0.7–0.8.9):

| Metrika | Hodnota | Poznámka |
|---|---:|---|
| Decode 1 stream | ~60–113 tok/s | oQ4e/oQ4h 4bit + Lightning MTP; 1k–32k kontext |
| Prefill 8k–32k | ~2 000–2 700 tok/s | oQ4e/oQ4h, různé verze |
| Decode @128k | ~55–80 tok/s | záleží na balíku a nastavení |
| Peak MLX paměť | ~73–91 GB | systémový peak až ~115 GB z 128 GB |
| Batch 4× / 8× | ~1,5× / ~1,9× | oQ4h 32k, 0.8.4 |

Staré záznamy webu (v0.6.3rc3, oQ3 3bit, 30,6 tok/s) jsou dnes **překonané**
a při přechodu na strategii by neměly zůstat.

---

## 4. Co strategie vyřeší a co ne

### Vyřeší

- **Šum z výběru enginu v rámci platformy.** Na DGX Sparku nebudou vedle sebe
  vLLM nightly, llama.cpp a TensorFold s nesrovnatelným nastavením.
- **Údržbu.** Tři enginy místo deseti+ forků; každý má jasný domov.
- **Jednoznačný návod.** Pro každé zařízení jeden doporučený engine a postup.
- **Změnu modelu v čase.** Všechny tři enginy sledují vývoj Qwen modelů;
  stačí aktualizovat balík a verzi enginu, ne skládat nový recept z patnácti
  komunitních patchů.

### Nevyřeší samo

- **Srovnatelnost napříč platformami.** Každá platforma používá jiný formát
  vah a jinou kvantizaci: Basalt NVFP4-DQ6_K, Halogen vlastní `.hgn`
  (v2, ~4,16 bpw trunk / 5,25 bpw včetně tabulky), oMLX MLX oQ4e/oQ4h/oQ5e.
  Čtyři bity na Macu nejsou totéž co NVFP4 na NVIDII ani ht4 na AMD.
  Výsledkem je „**co zařízení dá s doporučeným enginem**“, ne laboratorní
  srovnání stejného softwaru na různém železe.
- **Jednotný benchmark.** Každý engine měří jinak: Basalt má čtyři fixtury
  (conv/struct/prose + 16k/64k prompt) a vážený decode; Halogen měří kód,
  prózu, agentní tahy a `sweep` s prompt cache on; oMLX měří „Code (Python)“
  s vlastním nastavením KV a MTP. Bez společné matice metrik zůstanou čísla
  v tabulkách nesrovnatelná i po sjednocení enginů.
- **Dostupnost důkazů.** U Basaltu+RTX Spark chybí upstream měření; u
  Halogenu na Gorgon Halo je jen test starší verze od třetí strany; Halogen
  nejede na Windows, což je u Strix/Gorgon OEM boxů s Windows 11 podstatné.

---

## 5. Dopad na současný web a data

### Měření (`data/mereni.yaml`)

- Celkem 30 záznamů. Podle enginu: vLLM 10, oMLX 3, llama.cpp 3 (+ 2 forky),
  TensorFold 3, Gufo 3, ostatní 1–2.
- Pod novou strategii zůstávají jen 3 záznamy oMLX — a všechny jsou staré
  (v0.6.3rc3, oQ3, 30,6 tok/s). **Basalt ani Halogen v datech nejsou vůbec.**
- Postup podle `AGENTS.md`: nahradit, ne archivovat; staré záznamy odstranit
  a změnu zapsat do `data/zmeny.yaml`. Do doby nových měření budou stránky
  zařízení bez čísel (`[DOPLNIT]` / položka v `data/chybi.yaml`) — to je
  vědomá daň za čistotu, ne chyba.

### Obsah stránek

- vLLM je zmíněný na 92 českých stránkách (343 výskytů), llama.cpp na 71
  stránkách (223 výskytů), SGLang na 10, TensorFold na 5; v EN mutaci
  vLLM/llama.cpp na 39 stránkách.
- Přepsat bude potřeba návody (`/navody/`), stránky zařízení, modelovou
  stránku (`/modely/qwen3-8-flash-next/`), témata o provozu (kontext, MTP,
  KV cache, souběžnost) a slovníková hesla vázaná na jiné enginy.
- `data/modely.yaml` má v `kvantizace` jen vLLM/MLX/llama.cpp balíky; nově
  by měly být balíky tří referenčních enginů.
- `data/zarizeni.yaml` má v `software` vLLM, SGLang, llama.cpp, Ollama,
  LM Studio…; chce rozhodnout, co z toho zůstane jako „další možnosti“ a co
  se změní na referenční engine.

### YouTube pipeline (k vypuštění)

- `data/videa.yaml`: 429 záznamů (398 `prohlednuto`, 31 `zamitnuto`), 385 kB.
- `data/zdroje.yaml`: 117 zdrojů, z toho 7 `typ: youtube`.
- `sites/cz/src/components/Videa.astro` je importovaná na všech 7 stránkách
  zařízení; `getVideaVybrana()` vybírá záznamy s `popis_cs` a kvalitou ≥ 4.
- Skripty `scripts/videa.mjs`, `scripts/videa-hodnotit.mjs`,
  `npm run check:videa` (součást `npm run check`), napojení v `scripts/hlidac.mjs`.
- `scripts/schema.mjs` má `youtube` v enumu `zdroj.typ`; `AGENTS.md` má
  video pravidla v sekci 3.1.
- EN mutace má jen `VideaEn.astro`; obsahové stránky o generování videa
  s YouTube pipeline nesouvisí (nesmazat omylem).

### Co bude potřeba doplnit

- Nové zdroje do `data/zdroje.yaml`: Basalt (docs, releases/community runs),
  Halogen (docs/performance, changelog/tagy), oMLX (releases, benchmarky),
  a hlídání jejich vydání.
- Pravidlo, odkud se čísla berou: výrobce enginu vs komunitní `basalt-bench`
  vs oMLX komunitní benchmark; u každého čísla verze enginu, balík, KV,
  drafter, kontext, datum.

---

## 6. Podmínky a doporučení

1. **Upstream, nebo forky?** Doporučuji brát jako referenční jen upstream
   Basalt. Čísla z forků (SuperDistance, yanmindi, dingzhao100) označit jako
   jiný engine, nebo je nepoužívat. Jinak se nám do katalogu vrátí přesně to
   míchání, které chceme odstranit.
2. **Referenční balík pro každou platformu zvolit hned:**
   - Basalt: `NVFP4-DQ6_K` (výchozí) + `--kv int8`, default drafter, thinking off.
   - Halogen: výchozí v2 checkpoint (popř. ht43, ale jeden z nich musí být
     „referenční“), výchozí konfigurace, prompt cache on, thinking off.
   - oMLX: jeden 4bit balík (oQ4e nebo oQ4h; případně oQ5e jako kvalitnější
     varianta) + MTP on + pevné nastavení KV; thinking off.
3. **Společná matice metrik** minimálně: decode 1 stream pro kód a prózu,
   prefill + TTFT na 8k / 32k / 128k, agregát při 4 streamech, decode @128k,
   paměťový peak. Vždy s balíkem, KV, kontextem a verzí enginu. Vážený decode
   Basaltu nebrat jako hlavní číslo.
4. **RTX Spark:** do té doby, než v upstream Basaltu přibude komunitní běh
   Qwen3.8 Flash Next (nebo dokud ho nedodáme my vlastním měřením? — vlastní
   měření neděláme), uvést v `data/chybi.yaml` jako P0 mezeru dat; na
   stránkách ukázat jen doloženou podporu (návod, verze) bez čísel. Není
   čestné vydávat čísla forku za Basalt.
5. **Halogen a Windows:** na stránkách Strix Halo a Gorgon Halo výslovně
   napsat, že Halogen je nativní Linux (ne WSL2), vyžaduje UMA carve-out na
   minimu a jádro s AMD gfx1151 SVM opravami; kdo chce Windows, nemá přes
   tuto strategii referenční engine. Zvážit, zda je to pro web přijatelné.
6. **Licence Halogenu** je proprietární EULA (použití zdarma včetně
   komerčního, ale bez zdrojáků, zákaz redistribuce upraveného obrazu, žádná
   záruka). Na webu ji uvést tak, jak je; neříkat „open source“.
7. **oMLX čísla aktualizovat:** staré oQ3 záznamy (30,6 tok/s) nahradit
   současnými 4bit+MTP šedesáti až sto třinácti tok/s, ale až s pevně
   zvoleným balíkem; jinak se bude zdát, že Mac je 3× pomalejší, než je.
8. **YouTube odstranit jako samostatný krok:** smazat `data/videa.yaml`,
   `scripts/videa*.mjs`, `Videa.astro`/`VideaEn.astro`, importy z 7 stránek,
   `check:videa` z `package.json`, větev `youtube` ve schématu a napojení
   v hlídači; v `data/zdroje.yaml` odstranit 7 YouTube zdrojů; upravit
   `AGENTS.md` a `videa.md`. Content o generování videa zůstává.
9. **Přestavba důkazů:** nejdřív získat pár aktuálních čísel pro každou
   platformu (DGX Spark: nový Basalt 0.11 běh; Strix Halo: Halogen 0.24.2
   výchozí; Mac: oMLX 0.8.9 zvolený balík; Gorgon: potvrdit 0.24.2), teprve
   pak mazat staré záznamy a přepisovat stránky.

---

## 7. Zdroje (zkontrolováno 26. 12. 2026)

- Basalt: <https://basaltllm.com/>, <https://basaltllm.com/engine/>,
  <https://github.com/jesdga95/basalt> (README, `docs/platforms.md`,
  `docs/arm64.md`, `docs/models/qwen38-flash-next.md`, changelog, releases),
  komunitní běhy `docs/community/runs/qwen3.8-flash-next/` (230 JSON souborů;
  5 GB10 NVFP4 běhů Qwen3.8 FN) a `docs/community.md`.
- Basalt specifické běhy: PR #1139 (2. 12. 2026), PR #1650 (6. 12. 2026);
  nejnovější release v0.11.0 (23. 12. 2026, MIT).
- Halogen: <https://github.com/peonist-ai/halogen-flash-server>
  (README, `LICENSE.md` EULA 0.1 účinná 25. 8. 2026, `docs/performance.md`,
  `docs/configuration.md`, `docs/troubleshooting.md`, `docs/limits.md`,
  `CHANGELOG.md`), nejnovější tag v0.24.2.
- Halogen na Gorgon Halo: Petronella Technology Group,
  <https://petronellatech.com/ai/llm-benchmarks/hardware/ryzen-ai-max-pro-495/>
  (21. 11. 2026, halogen 0.20.7).
- oMLX: <https://github.com/jundot/omlx> (README, releases: v0.8.9
  23. 12. 2026, Apache-2.0), benchmarky <https://omlx.ai/benchmarks/performance>
  (veřejné session M5 Max 40c / 128 GB, 4bit + MTP, 0.7–0.8.9).
- Vlastní kontrola dat: `data/mereni.yaml` (30 záznamů), `data/zdroje.yaml`
  (117 zdrojů), `data/videa.yaml` (429 záznamů), počty výskytů enginů
  v `sites/cz/src/content/docs/` a `sites/eu/...`.
