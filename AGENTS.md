# AGENTS.md — pravidla pro práci na projektu Local Inference

Tento projekt staví dva informační weby o **lokální AI na hotových zařízeních**:

- **localinference.cz** — česky, výchozí mutace.
- **localinference.eu** — anglicky, samostatné repo i doména.

Web není zpravodajský magazín ani recenzní server. Je to **živý průvodce a databáze**:
pro každé hotové zařízení ukazuje, které současné modely na něm poběží, jak rychle
a co od nich čtenář může čekat.

> **Strategie od 26. 12. 2026:** tři referenční enginy podle platformy —
> **Basalt** pro NVIDIA (DGX Spark, RTX Spark), **Gufo** pro AMD gfx1151
> (Strix Halo, Gorgon Halo) a **oMLX** pro Apple Silicon (Mac Studio, MacBook
> Pro). Katalog je multi-modelový. Podrobná pravidla, rozhodnutí a plán
> migrace jsou v [`plan-nove-strategie.md`](plan-nove-strategie.md), ověření
> v [`overeni-nove-strategie.md`](overeni-nove-strategie.md).

---

## 1. Vymezení obsahu — co na web patří a co ne

### Patří

- **Jen hotová zařízení se 64 GB a více unified paměti.** DGX Spark,
  RTX Spark mini/notebook, OEM boxy se Strix Halo, Mac Studio/MacBook Pro
  (i jejich 64GB konfigurace). Nic, co si člověk skládá z komponent, a nic
  pod 64 GB. **64GB tier** je jen pro menší modely katalogu (Qwen4-35B-A3B,
  Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer 1.5 30B, Inkling 2 Mini);
  Qwen3.8 Flash Next a Mistral 5 Nano vyžadují 128 GB.
- **Tři referenční enginy podle platformy:** **Basalt** (jen upstream, ne
  forky) pro NVIDIA — DGX Spark, RTX Spark mini a notebook; **Gufo** pro
  AMD gfx1151 (Strix Halo, Gorgon Halo); **oMLX** pro Apple Silicon (Mac
  Studio, MacBook Pro). Každé zařízení má jeden referenční engine; čísla
  v katalogu jsou jen z něj. Ostatní enginy (Ollama, LM Studio, vLLM,
  llama.cpp, SGLang, TensorFold, forky…) se nedoporučují — lze je zmínit jen
  ve slovníku nebo jako vysvětlení „proč ne / co je jinak“, nikdy jako
  referenční cestu ani jako čísla v katalogu.
- **Multi-modelový katalog bez jediného výchozího modelu.** Katalog tvoří
  sedm modelů dostupných s referenčními enginy, které se celé vejdou na jedno
  zařízení: na 64 GB tieru běží pět menších modelů (Qwen4-35B-A3B,
  Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer 1.5 30B, Inkling 2 Mini) a na
  128 GB se k nim přidají Qwen3.8 Flash Next a Mistral 5 Nano. Qwen3.8 Flash
  Next je starší model (legacy) a jeden ze sedmi — není výchozí benchmark
  použitelnosti ani důvod, proč by web měl vyžadovat 128 GB.
  Model musí podporovat alespoň jeden referenční engine; u každého modelu je
  matice podpory Basalt / Gufo / oMLX (ano/ne + balík + minimální verze
  enginu) a „ne“ se nezamlčuje.
- **Každé číslo v katalogu je vázané na verzi enginu, modelu a balík.**
  Verze enginu mění výkon i o desítky procent; měření bez `engine_verze`,
  verze/revize modelu, `balik` a data nepatří do katalogu.
- **MoE modely** s malým počtem aktivních parametrů. Dense modely zařazujeme
  jen s výslovným zdůvodněním (např. Qwen3.8-27B s nižší souběžností); dense
  model, který na zařízení poběží nepoužitelně, je jen varování.
- **Jen modely, které se celé vejdou na jedno zařízení** — včetně KV cache
  a rozumného kontextu. Modely, které vyžadují pool, tensor parallel mezi
  boxy nebo offload do pomalejší paměti, do katalogu nezařazujeme.
- **Rychlost v praxi:** decode tok/s, TTFT, prefill, chování na dlouhém
  kontextu, souběžnost, spotřeba, hluk, cena.
- **Co od modelu čekat:** kvalita, čeština, práce s nástroji, vidění,
  kontext, licence, velikost vah, kde model nestačí.
- **Zdroje a vývoj v čase:** měření, změny cen, nové modely, nové verze
  runtime. Každý údaj má datum a odkaz.

### Nepatří

- Návody na stavbu PC, whitebox servery, racky a datacentrové GPU.
- Modely, které se na jedno zařízení nevejdou nebo vyžadují offload/pool.
- Trénink a fine-tuning modelů.
- Historické a jiné modely jako doporučení.
- Obecné AI novinky, které se netýkají lokálního provozu.
- YouTube videa a jejich fronta (pipeline zrušena 26. 12. 2026) — žádná přidaná hodnota.
- Externí recenze zařízení (recenzní weby o noteboocích a mini PC) —
  nevyhledáváme, nesledujeme ani necitujeme: bývají zastaralé vůči referenčním
  enginům. Zařízení popisujeme z oficiálních specifikací, referenčních enginů
  a doložených měření.
- Marketingové fráze, affiláty bez označení, „revoluce“ a „game-changer“.

---

## 2. Jazyk

### 2.1 Cílová skupina a tón

Píšeme pro **lidi a malé týmy**, které zvážují vlastní AI — živnostníky,
správce IT, nadšence i firmy. Mají rozpočet na zařízení a chtějí vědět, co od něj čekat — nejsou to
ML inženýři ani lidé, kteří chtějí benchmarky.

- **Každá stránka začíná lidsky:** co to je, pro koho to je, co to
  stojí a co od toho čekat. Teprve potom tabulky a technické detaily.
- **Byznys před technikou:** piš o úlohách, času, penězích, rizicích,
  podpoře, prostoru a elektřině. Tok/s je důkaz, ne cíl.
- **Každý pojem vysvětli při prvním výskytu jednou větou.** Klidně
  přirovnáním. Čtenář nemá vědět, co je KV cache, dokud mu to neřekneme.
- **Odděluj vrstvy:** krátké shrnutí pro vedení, detaily pro technické
  čtenáře. Nikoho nepodceňuj, ale nikoho nenutí číst všechny tabulky.
- **Žádný marketing ani strašení.** Žádné „revoluce“, „game-changer“,
  „suverenita“. Konkrétní čísla, konkrétní limity.
- **Test:** majitel firmy, který nikdy nespustil model, má po prvním
  odstavci vědět, jestli ho to zajímá a co ho bude stát.

- Piš **česky, jasně a konkrétně**. Čtenář má být technicky zvídavý, ale
  nemusí být strojař. Každý odborný pojem při prvním výskytu vysvětli jednou větou.
- Krátké věty, činný rod, oslovování čtenáře („zjistíte“, „vyberte“).
- Technické názvy nech v originále: DGX Spark, RTX Spark, Strix Halo, Basalt,
  Gufo, oMLX, MoE, TTFT, prefill, tok/s. Vysvětli je, ale nepřekládej.
  Staré enginy (vLLM, llama.cpp, Ollama, LM Studio…) jen jako výklad, ne
  doporučení.
- Čísla piš po česku: desetinná čárka, tisíce s mezerou (6 950 USD, 70 tok/s).
- Nepoužívej „suverenita“, „revoluce“, „unikátní řešení“, „game-changer“.
- Anglická mutace není doslovný překlad. Přizpůsob idiomaticky, ale fakta
  a data musí zůstat shodná.

---

## 3. Fakta, čísla a důvěryhodnost

Toto je nejdůležitější pravidlo projektu.

- **Vlastní měření neprovádíme.** Nemáme laboratoř a žádné zařízení
  fyzicky netestujeme. Web je
  **interpretace veřejných dat**: sbíráme měření od výrobců, nezávislých
  testů a komunity, normalizujeme podmínky, hledáme rozpory a vysvětlujeme,
  co z nich plyne. Nikdy netvrď, že číslo pochází z našeho testu.
- **Každé ověřitelné tvrzení má zdroj.** Nejen tabulka na konci stránky:
  u konkrétního čísla nebo tvrzení uveď odkaz přímo v textu nebo v poznámce
  pod tabulkou. Čtenář má mít možnost si tvrzení ověřit bez hledání.
- **Každé číslo má datum.** Cena, rychlost, paměť, spotřeba, dostupnost.
  Formát v datech: `overeno: 2026-11-04`, `zdroj: https://…`.
- **Rozlišuj typy údajů:**
  - `namereno` — měření **převzaté od zdroje**, ne naše. Vždy uveď
    `mereno_kym` (`vyrobce` / `nezavisle` / `komunita`), zařízení, model
    (+ verzi/revizi modelu), kvantizaci/balík, referenční engine (`basalt` /
    `gufo` / `omlx`) a jeho verzi, délku kontextu, souběžnost, fixturu
    (kód / próza / JSON / konverzace / agregát) a další nastavení, které
    výsledek ovlivňuje (MTP/drafter, KV cache, prompt cache, flash
    attention, teplota, power limit).
  - `vypocet` — odvozené z **podložených vstupů** (roofline, kapacita).
    Uveď vzorec a zdroje vstupů. Nikdy to nevydávej za měření.
  - `vlastni` — nepoužíváme a neplánujeme; vlastní měření neprovádíme.
- **Neodhaduj.** Když pro tvrzení není zdroj, **hledej ho**. Když ho
  nenajdeš, napiš `[DOPLNIT: co]` nebo tvrzení vynech. Číslo „od oka“
  na web nepatří. Výjimka je `vypocet` z podložených vstupů, jasně označený
  jako výpočet, ne jako očekávaná realita.
- **Kvalita zdroje:** rozlišuj `oficialni` (výrobce, model card, dokumentace),
  `nezavisle` (nezávislé měření, benchmark), `komunita` (uživatelské měření,
  fórum) a `vypocet`. U výrobcem udávaných čísel to napiš.
- **Důvěryhodnost:** `vysoka` = 2+ nezávislé zdroje se shodou; `stredni` =
  jeden nezávislý nebo více komunitních; `nizka` = jediný komunitní nebo
  výrobcem udávaný údaj. Ke každému klíčovému číslu uveď `duveryhodnost`.
  Když 2+ zdroje nejsou, aktivně je hledej; nespoléhej na jeden.
- **Licence odvozenin:** uveď licenci, kterou uvádí vydavatel, i licenci
  základního modelu. Když se rozcházejí, popiš obě a rozdíl; nevybírej
  „lepší“ variantu a netvrď, že rozpor je vyřešený.
- **Triangulace:** u klíčového čísla uveď, kolik zdrojů se shoduje a co
  z toho plyne. Jeden zdroj není důkaz, i když je oficiální.
- **Normalizace:** při srovnání ukazuj **raw** i podmínky, za kterých bylo
  číslo naměřeno. Normalizované číslo uváděj jen tehdy, když je to
  `vypocet` z podložených vstupů; jinak zůstaň u raw hodnot a popiš rozdíly.
- **Co nevíme:** chybějící data jsou veřejná. Každá stránka s čísly má
  sekci „Kde je nejistota“ nebo odkaz na `/zdroje/co-nevime/`.
- **Rozpory:** když se zdroje rozcházejí, ukaž **rozsah** a vysvětli, čím to
  je (kvantizace, engine, kontext, souběžnost, teplota). Nevybírej jen
  nejlepší číslo.
- **Plánovací číslo:** použij **spodní hranici naměřeného rozsahu** nebo
  konzervativní hodnotu, kterou umíš doložit. Neuveřejňuj vlastní odhad
  jako fakt. Uváděj, z čeho číslo vychází.
- **Roofline jako kontrola:** pokud naměřené číslo převyšuje teoretický
  roofline, ozna ho jako podezřelé nebo vysvětli, co ho zrychlilo (MTP, NPU,
  jiná kvantizace). Pokud je hluboko pod ním, vysvětli proč (jádra, teplota,
  bez MTP).
- **Interpretace je součást výstupu.** U každé tabulky musí být věta
  „co z toho plyne pro denní použití“, ne jen čísla.
- **Nikdy nevymýšlej fakta.** Když údaj chybí, napiš `[DOPLNIT: co]` a pokračuj.
- **Ceny:**
  - vždy s datem a zdrojem,
  - na české mutaci **vždy primárně CZK**. Známou českou cenu uveď první;
    když českou cenu neznáme, přepočítej z USD kurzem **ČNB** a výslovně
    označ **odhad**. USD patří do závorky: `162 990 Kč vč. DPH (6 950 USD)`.
  - u české maloobchodní ceny uveď, zda je **s DPH** nebo bez DPH,
  - na anglické mutaci **vždy primárně USD** jako list price bez DPH
    a dopravy. EN je mezinárodní edice bez lokálních cen a bez odkazů
    na prodejce; EUR ani CZK se nepřepočítávají.
  - pořadí je vždy **místní měna → původní měna v závorce**, nikdy naopak.
  - s poznámkou „bez dopravy, přepočet je orientační“.
  - Kurzy drž v `data/kurzy.yaml`; nepřepočítávej ručně v textu.
- **Affiliate odkazy:** affiliate odkazy jsou **jen na jedné stránce**,
  `/kde-koupit/` (rozcestník „Kde koupit zařízení pro lokální AI“).
  Vedou na kategorie Alza.cz s parametry `idp=12510&banner_id=41939`
  a mají `rel="sponsored"`. **Jinde na webu na Alzu neodkazujeme vůbec** —
  cena se cituje textem („Alza.cz, 23. 11. 2026“), bez href. Odkaz na
  rozcestník dělá komponenta `AlzaCena` (interní odkaz, ne prodejní).
  Hlídá to `npm run check:obsah` (odkaz na Alzu mimo rozcestník = chyba)
  a `npm run check:data` (idp v datech = chyba).
  Vysvětlení je na `/o-webu/pravni/`, štítek u každého odkazu není
  potřeba. Provize nesmí ovlivnit hodnocení ani pořadí zařízení.
  **EN mutace affiliate odkazy nepoužívá a na prodejce neodkazuje.**
- **E-shop není zdroj.** Alza (ani jiný obchod) se uvádí **jen jako
  zdroj ceny**, a to textem; odkaz na kategorii je jen na rozcestníku.
  Produktová URL smí zůstat jen v datovém poli `url` pro ověření ceny;
  do textů, do `zdroj` ani do `Zdroje` nepatří. Když je obchod jediný
  podklad pro specifikaci, měření nebo tvrzení, zdroj se **neuvede
  vůbec** — místo toho se najde výrobce, nezávislý test nebo se tvrzení
  vypustí. Hlídá to `npm run check:obsah` a `npm run check:data`.
- **Ceny v tabulkách:** jen **koncová cena včetně DPH**. Sloupce „bez DPH“
  a „dostupnost“ neuváděj — čtenáře zajímá, co zaplatí.
- **Jen aktuální ceny.** Žádné „původně“, přeškrtnuté ceny, slevy ani
  historie zdražování. Vždy jedna cena k datu ověření; stará se nahradí.
- **Kontext:** maximální kontext není doporučený provozní bod. U každého
  modelu uváděj tři čísla: **nativní maximum**, **doporučený provozní kontext**
  a **reálně udržitelný kontext na daném zařízení**. Kvalita a rychlost jsou
  na kratším kontextu lepší; maximum je strop, ne cíl.
- **Vision:** u modelů předpokládej vision, pokud model card výslovně neříká
  jinak. Do dat zapisuj `vision: true` jako výchozí a výjimky označ.
- **Benchmark ≠ provoz.** Naměřené single-stream číslo je horní hranice.
  V provozu s frontou, logováním a souběžností počítej s 10–25 % méně.
- **Odlišuj výrobcem udávané a nezávisle naměřené.** Apple, NVIDIA a výrobci
  boxů měří rádi na nejlepší konfiguraci.

### Kanonické zdroje

| Co | Odkud |
|---|---|
| Qwen a další modely: model cards, benchmarky, balíky | `qwen.ai/blog`, Hugging Face `Qwen/*` a další vydavatelé |
| Basalt (NVIDIA): engine, balíky, komunitní běhy | `basaltllm.com`, GitHub `jesdga95/basalt`, `docs/community/runs/` |
| Gufo (AMD gfx1151): engine, měření, balíky | GitHub `gufo-org/gufo`, `docs/models/*`, `gufo.blog/benchmarks`, Hugging Face `gufo-org/*` |
| oMLX (Apple Silicon): engine, oQ kvantizace, benchmarky | GitHub `jundot/omlx`, `docs/oQ_Quantization.md`, `omlx.ai/benchmarks` |
| Nezávislé inference benchmarky | `inferencex.semianalysis.com`, nezávislé benchmarky přímo na referenčních enginech |
| NVIDIA DGX Spark / Station | `nvidia.com`, dokumentace, GTC |
| NVIDIA RTX Spark | `nvidia.com`, Windows on Arm porting guide, OEM nabídky |
| AMD Strix Halo / Gorgon Halo | `amd.com`, OEM stránky (GMKtec, Minisforum, HP…) |
| Ceny a dostupnost | oficiální obchody výrobců a OEM, s datem |
| Kurzy pro přepočet | ČNB (CZK), ECB (EUR), s datem |

Staré zdroje (recipes.vllm.ai, llamaperf, Gufo, Strata, TensorFold…) se
v katalogu nepoužívají; mohou zůstat jen u výkladu nebo historie, nikdy
jako zdroj čísel v katalogu. Nový zdroj přidávej jen tehdy, když je jasné,
**co z něj na web teče** (konkrétní tabulka nebo stránka), a zapiš ho do
`data/zdroje.yaml`.

### 3.1 Správa zdrojů a aktualizace

Web stojí na datech, která stárnou. Proto má každý zdroj a každý údaj
vlastní evidenci:

- **`data/zdroje.yaml`** — registr zdrojů. U každého: `id`, `nazev`, `url`,
  `typ` (`rss`, `github`, `hf`, `html`, `api`), `co_sledujeme`, `frekvence`,
  `priorita`, `posledni_kontrola`, `stav`.
- **Vlastní nástroj Dropcord** (`https://dropcord.localinference.eu/`, open
  source MIT): hlídá se `dropcord-web`, `dropcord-repo` (GitHub release a
  změny), `dropcord-download` (verze a platformy), `dropcord-security`
  (šifrování a relay) a `dropcord-basalt` (testovaná integrace s Basaltem).
  Při nové verzi nebo změně testovaných enginů aktualizovat homepage
  (`DropcordHero` na CZ i EN), témata `/temata/dropcord/` a `/topics/dropcord/`
  a odkazy z podstránek; hlásí to `hlidac`.
- **`data/kurzy.yaml`** — kurzy ČNB a ECB s datem a zdrojem.
- **`data/enginy.yaml`** — tři referenční enginy (basalt, gufo, omlx):
  platforma, aktuální verze a datum vydání, licence, požadavky, stránka,
  zdroje, datum ověření.
- **`data/modely.yaml`** — více modelů; každý nese `verze`/`revizi`, `baliky`
  (engine × balík: název, velikost, bpw, min. RAM, zdroj, `referencni`) a
  `podpora` (basalt / gufo / omlx: ano/ne, minimální verze enginu,
  poznámka).
- **`data/mereni.yaml`** — každé měření s konfigurací (viz níže); jen
  referenční engine daného zařízení, s `engine_verze`, modelem/verzí, balíkem
  a fixturou.
- **`data/zmeny.yaml`** — ručně psaný changelog: co se změnilo, kdy a které
  stránky se to týká.
- **`data/chybi.yaml`** — registr mezer: co chybí, kde, proč, kde hledat,
  priorita, stav a dávka. Přehled generuje `npm run chybi`.
- **YouTube pipeline byla zrušena** (26. 12. 2026): žádná `data/videa.yaml`,
  žádné skripty `videa*`, žádné YouTube zdroje. Videa se nesledují ani
  nepublikují.
- **`scripts/hlidac.mjs`** — pravidelná kontrola zdrojů. Umí RSS/Atom,
  GitHub releases, změny model card na Hugging Face a hash klíčové části
  HTML stránky. Hlídá vydání enginů (Basalt a oMLX přes GitHub releases,
  Gufo přes GitHub releases a `CHANGELOG.md`) a změny seznamů dostupných modelů
  enginů. Nové verze a modely reportuje jako podnět k reverifikaci čísel
  (Basalt mezi verzemi mění výkon modelů i o desítky procent). U RSS ukládá
  položky a reportuje nové titulky s odkazy; bere posledních 90 dní.
  Volitelný `filtr` omezí položky podle slov v titulku. Porovná stav
  s `data/stav-zdroju.json`, vypíše report a případně založí issue.
  **Nikdy nemění obsah sám.**
- **Týdenní běh** — scheduled task v OpenChamber, pondělí 09:00
  Europe/Prague: spustí `npm run hlidac`, commitne `data/stav-zdroju.json`
  a report roztřídí (ceny, nové verze enginů a modelů, chyby zdrojů). Běží
  tam proto, že na report navazuje triage; počítač s OpenChamber ale musí být
  zapnutý. Součástí běhu je **kontrola Alza.cz v OpenChamber browseru**:
  zdroje `alza-*` jsou `kontrola: manual`, protože fetch vrací 403, ale agent
  kategorie a produkty v prohlížeči otevře a ověří cenu i dostupnost
  u katalogových SKU. Postup a úskalí jsou v 3.4. Změny zapíše do
  `data/*-oem.yaml`, `data/historie-cen.yaml`, `data/zarizeni.yaml`
  a `data/zmeny.yaml` a stejnými čísly sladí texty stránek.
  Workflow `hlidac.yml` zůstává jen na ruční spuštění
  (`workflow_dispatch`) jako záloha a pro ověření po změnách skriptu.
- **Aktualizační checklist:** ověřit cenu → ověřit model → ověřit měření →
  upravit data → aktualizovat `overeno` → **stejné datum i v textech**
  („k 4. 11. 2026“, „Naposledy ověřeno“, popisky u tabulek a odkazů
  na zdroje) na všech stránkách, které údaj citují → zapsat do
  `zmeny.yaml` → build. Datum, které zůstane na staré hodnotě, je vada:
  čtenář nepozná, že cena je ověřená dnes.

Pravidlo: **každý údaj má svého vlastníka a datum kontroly.** Když se zdroj
nedá ověřit, údaj se označí `[DOPLNIT]` nebo se z webu odstraní.

- **Aktualizace po vydání enginu nebo nové revizi modelu:** zkontrolovat
  release notes / changelog → zjistit, kterých modelů a metrik se změna týká
  → aktualizovat `engine_verze` / verzi modelu → přeměřit nebo doplnit čísla
  → datum `overeno` i `last_verified` → zapsat do `zmeny.yaml`. Číslo bez
  verze enginu je v katalogu vada.

**Zmizelý zdroj nebo nabídka se odstraňuje, nearchivuje.** Když se produkt
přestal prodávat, stránka vrací 404 nebo model zmizel a nenajde se náhradní
veřejný zdroj, údaj (SKU, měření, odkaz) se odstraní z dat i z webu. Web je
nástroj pro rozhodnutí dnes, ne obraz historie. Odstranění se zapíše do
`data/zmeny.yaml` a položka v `data/chybi.yaml` se uzavře jako `hotovo`
s důvodem. Pozor na rozdíl mezi „nedostupné" (403, bot protection, výpadek)
a „přestalo existovat" (404, stažený produkt, mrtvý model) — odebírá se jen
druhé. Historie cen se na webu nezobrazuje; v `data/historie-cen.yaml`
zůstává jen poslední záznam na konfiguraci.

### 3.2 Registr mezer a dávkové doplňování

Chybějící údaje se neřeší náhodně. Všechno, co chybí, je v
`data/chybi.yaml`; nic se nedohledává „až se to objeví“.

- **Jedna položka = jedna mezera.** Má `id`, `oblast`, `titulek`,
  `co_chybi`, `kde` (stránky), `priorita` (P0–P2), `stav`, `davka`,
  `hledat`, `zdroj` a `overeno`.
- **Dávka** je téma, které se řeší najednou. Uvnitř dávky platí pořadí
  P0 → P1 → P2.
- **Stavy:** `otevreno`, `hleda-se`, `ceka-na-vas` (rozhodnutí
  provozovatele), `prubezne` (opakovaná kontrola), `hotovo`.
- **`[DOPLNIT]` v článku musí mít položku v registru.** `npm run
  check:chybi` upozorní na stránku, jejíž `[DOPLNIT]` nekryje žádná
  otevřená položka — buď ji kryjí jen hotové (mezera se vrátila), nebo
  ji nekryje nic. To brání tichému růstu seznamu.
- **Postup:** dohledat veřejný zdroj → zapsat do `data/*.yaml` s datem
  a typem → upravit text → přidat zdroj → changelog → `stav: hotovo`
  → `npm run chybi:zapis` → `npm run check`.
- **Příkazy:** `npm run chybi` (přehled), `npm run chybi:zapis`
  (přepíše `chybi.md`), `npm run check:chybi` (validace).
- **Veřejný seznam** je jen výběr na `/zdroje/co-nevime/`; interní
  registr obsahuje víc a nemusí být veřejný.

Když se objeví nová mezera, založí se položka **hned**, ne až při
psaní stránky. Když se položka vyřeší, nezůstane v textu `[DOPLNIT]`
ani v datech `null`.

### 3.3 Objevování nového obsahu

Registr mezer řeší, co u **zařazených** věcí chybí. Nové věci mají
vlastní cestu: `data/objevy.yaml` a postup v `postup-objevovani.md`.

- **Kandidát jde nejdřív do objevů**, ne rovnou do katalogu. Má `typ`,
  `nazev`, `url`, `proc`, `stav` a datum.
- **Týdně** se projde trending na Hugging Face, nové modely na HF, vydání
  a seznamy modelů tří referenčních enginů, r/LocalLLaMA a české ceny.
  **Měsíčně** OEM stránky, nezávislá měření a Search Console.
- **Filtr:** jen 64 GB+ turnkey zařízení (64GB tier jen na menší modely),
  generativní modely zvlášť, vše s veřejným zdrojem. **Modely:** katalogový
  model = kterýkoli model snadno dostupný s alespoň jedním referenčním
  enginem (Basalt / Gufo / oMLX), který se vejde na 64 GB (nebo 128 GB)
  zařízení včetně KV cache. U kandidáta ověřit
  podporu ve všech třech enginech (matice `podpora`), balíky, licenci a
  minimální verzi enginu. Katalog je multi-modelový (sedm modelů); Qwen3.8
  Flash Next je legacy jeden ze sedmi, výchozí doporučení se řídí úlohou,
  pamětí (64/128 GB) a podporou enginů.
- **Triage:** patří to na web? je to nové? dá se to doložit? má to
  hodnotu pro čtenáře?
- **Po schválení** vznikne stránka nebo záznam v `data/*.yaml`; chybějící
  data se zapíšou do `data/chybi.yaml`. Kandidát se přepne na `prevzato`,
  zamítnutý na `zamitnuto` s důvodem.
- **Příkaz:** `npm run objevy` vypíše kandidáty podle stavu.

Podrobný postup, zdroje a rozhodovací strom jsou v
`postup-objevovani.md`. Když kandidát projde jen částí filtru, rozhodne
provozovatel — agent ho nezamlčí ani nezařadí sám.

### 3.4 Kontrola Alzy v prohlížeči

Alza vrací fetchi 403, proto jsou zdroje `alza-*` v `data/zdroje.yaml`
`kontrola: manual`. Ceny se ověřují v OpenChamber browseru v rámci
týdenního běhu; nikdy se neberou z vyhledávače ani z druhé ruky.

- **Kategorie:** Počítače s NVIDIA RTX Spark (18925089), AI počítače
  (18907789), Notebooky s RTX Spark (18924563), Mac Studio (18894763),
  MacBook Pro (18900520).
- **Produkty:** odkazy jsou v `data/*-oem.yaml` a `data/zarizeni.yaml`.
  Když na stránce nesedí objednací kód, hledej přes
  `https://www.alza.cz/search.htm?exps=<kód>`.
- **Parametry v URL** (hash za `#f`): paměť `par70=<MB>--<MB>`
  (128 GB = `131072`), cena `limit=-1--<Kč>`. Pořadí `sc` pořadí nemění
  a `cst` (stav zboží) se chová nekonzistentně — „jen nové“ filtrovat
  nelze, místo toho ověř extrémy podle objednacího kódu.
- **Hash nespustí reload.** Bez `?r=<timestamp>` před `#f&…` prohlížeč
  vrátí starý obsah i po změně filtru. Vždy otevírej `…?r=<ts>#f&…`
  a zkontroluj počet položek.
- **Cena:** ber tu, jejíž `cena / 1,21` sedí na údaj „bez DPH“; druhá
  přeškrtnutá je původní. Akční cena je aktuální cena, ne „původně“.
- **U každého SKU** ověř cenu s DPH, cenu bez DPH, dostupnost a objednací
  kód. Výsledek zapiš do `data/*-oem.yaml`, `data/historie-cen.yaml`,
  `data/zarizeni.yaml` (`cena_czk`, u Maců `konfigurace`) a
  `data/zmeny.yaml`.
- **Rozsahy u Maců:** `cena_czk.od/do` se počítá z `konfigurace`;
  `npm run check:data` hlídá, že sedí.

---

## 4. Šablony stránek

### Stránka zařízení

Povinné části:

0. Krátká věta „Toto jsou převzatá měření, ne naše“ (nebo odkaz na
   metodiku), pokud stránka obsahuje čísla od zdrojů.
1. H1 + jednořádkový verdikt („Nejlevnější cesta k 128 GB paměti“).
2. Rychlá fakta: paměť, propustnost, cena (CZK k datu, USD v závorce), forma, OS,
   **referenční engine + verze**, příkon.
3. **Co na něm poběží** — modely, které podporuje referenční engine zařízení;
   tabulka měření s balíkem, kontextem, rychlostí, typem údaje (naměřeno /
   výpočet) a důvěryhodností. Čísla jen z referenčního enginu zařízení.
4. **Jak rychle** — krátký a dlouhý kontext, TTFT, prefill, souběžnost.
5. **Kontext, který zařízení reálně udrží** — 32k / 128k / 262k a co to
   udělá se souběžností.
6. **Co od toho čekat** — pro koho ano, pro koho ne, kde je limit.
7. **Na co si dát pozor** — throttling, omezení enginu (Gufo plně testovaný na Linuxu,
   nativní Windows je vývojový cíl; Basalt Windows Arm64 vyžaduje CUDA 13.4+ / R616; oMLX macOS 15+),
   uzavřený stack, cena paměti…
8. Zdroje + `last_verified`.

U každého zařízení je odkaz na stránku jeho referenčního enginu (`/enginy/…`)
a jeho omezení. Kde nejsou upstream data pro danou kombinaci (např. Basalt na
RTX Spark), uvádí se jen doložená podpora a mezera v `chybi.yaml`, ne čísla
forků.

### Stránka modelu

0. Krátká věta „Toto jsou převzatá měření, ne naše“ (nebo odkaz na
   metodiku), pokud stránka obsahuje čísla od zdrojů.
1. H1 + pozice modelu („spodní hranice, která stačí na denní práci“).
2. Specifikace: celkové/aktivní parametry, **verze/revize modelu**, **nativní
   maximum kontextu**, **doporučený provozní kontext**, modality (vision jako
   výchozí), licence, velikost vah při kvantizacích podle balíků.
3. **Co umí** — benchmarky, čeština, nástroje, vidění, silné a slabé stránky.
4. **Kolik potřebuje paměti a na čem poběží** — tabulka balíků podle
   referenčních enginů (`basalt` / `gufo` / `omlx`), minimální zařízení;
   **matice podpory** s „ano/ne“ pro všechny tři enginy + minimální verze
   enginu; „ne“ se nezamlčuje.
5. **Jak rychle na zařízeních** — naměřeno vs. vypočteno, včetně verze
   enginu, balíku a konfigurace.
6. **Kontext: maximum není doporučení** — kde je kvalita nejlepší, co zvládne
   zařízení, kde se rozpadá souběžnost.
7. **Kde dává smysl a kde ne.**
8. Zdroje + `last_verified`.

### Stránka návodu

Pro každou platformu jeden návod „první spuštění“:

1. **Co budete potřebovat** — OS, ovladače, místo na disku, účet; u Gufa
   Linux (kernel 6.18.4+, firmware 20260110+, UMA carve-out na minimum 512 MiB, GTT, memlock;
   nativní Windows ZIP jako vývojový cíl), u Basaltu CUDA 13+ / R580+ (Windows Arm64 CUDA 13.4+ / R616), u oMLX macOS 15+.
2. **Krok 1: první boot / aktualizace** — přesné příkazy nebo odkazy.
3. **Krok 2: ověření GPU** — `nvidia-smi`, `rocminfo` nebo ekvivalent.
4. **Krok 3: rychlý test** — menší model, ať uživatel do 30 minut vidí
   odpověď.
5. **Krok 4: plný model** — postup na referenčním enginu (Basalt / Gufo /
   oMLX), oficiální příkazy, varování na velikost a dobu načtení.
6. **Krok 5: připojení z jiného zařízení** — API, port, bezpečnost.
7. **Když to nefunguje** — tabulka příznaků a kontrol podle enginu.
8. Zdroje + `last_verified`.

**Pravidla:** každý příkaz má zdroj (oficiální dokumentace enginů především);
když je krok komunitní, označ to. Nikdy netvrď, že jsme postup testovali.
Návody vedou na referenční engine platformy; staré enginy jen jako poznámka
„co je jinak“.

### Datový list měření

Každý záznam musí mít:

- datum, zařízení, model (+ verze/revize modelu),
- **kdo měřil** (`mereno_kym`: vyrobce / nezavisle / komunita),
- **důvěryhodnost** (`vysoka` / `stredni` / `nizka`) a proč,
- referenční engine zařízení (`basalt` / `gufo` / `omlx`) a jeho verzi
  (`engine_verze`),
- balík (`balik`) a kvantizaci (NVFP4-DQ6_K, Gufo UD-Q4_K_XL + DFlash2, oMLX oQ4e-mtp…),
- fixturu (`fixtura`: kód / próza / JSON / konverzace / agregát),
- kontext (délku promptu a kontextový strop),
- TTFT, prefill tok/s, decode tok/s, agregát a souběžnost,
- nastavení, které může výsledek ovlivnit: MTP/drafter, KV cache dtype,
  prompt cache, flash attention, chunked prefill, teplota, power limit,
- typ (`namereno` / `vypocet`; `vlastni` nepoužíváme) a zdroj,
- **rozptyl** nebo jiné zdroje se stejnou konfigurací,
- **interpretaci**: co z čísla plyne pro denní použití a kde je limit.

Když nastavení neznáme, napiš `[DOPLNIT]` — nikdy nevynechávej mlčky.
Když se zdroje rozcházejí, uveď oba a napiš, čím to je. Měření jiných enginů
než referenčních se do `data/mereni.yaml` nezařazují; výjimkou je jen
výslovně označený výklad mimo katalog.

### Vysvětlující stránka

- Jeden pojem na stránku, jeden hledaný termín v H1.
- Vysvětlení od problému čtenáře, ne od definice.
- Konkrétní čísla a příklad na skutečném zařízení.
- Na konci „Kudy dál“ s 2–4 interními odkazy.

---

## Kde je 64 GB tier a co na něm běží

- **Stránka:** [64 GB zařízení](/zarizeni/64gb/) je přehled tieru. Každá
  64GB konfigurace má vlastní stránku zařízení:
  [Mac Studio 64 GB](/zarizeni/mac-studio-64/),
  [MacBook Pro 16" M5 Max 64 GB](/zarizeni/macbook-pro-64/),
  [RTX Spark mini 64 GB](/zarizeni/rtx-spark-mini-64/),
  [RTX Spark notebook 64 GB](/zarizeni/rtx-spark-notebook-64/) a
  [GMKtec EVO-X2 64 GB](/zarizeni/strix-halo-64/).
- **Modely:** Qwen4-35B-A3B, Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer
  1.5 30B a Inkling 2 Mini (podle matice podpory enginu). To je pět ze sedmi
  modelů katalogu.
- **Potřebují 128 GB:** Qwen3.8 Flash Next (legacy) a Mistral 5 Nano — jejich
  referenční balíky se na 64 GB s rozumnou KV cache nevejdou.
- **Zobrazení měření:** výchozí tabulky a přehledy ukazují jen měření na
  aktuální verzi referenčního enginu (Basalt 0.11.0, Gufo 0.45.0, oMLX
  0.8.9) a v referenčním balíku daného modelu. Starší verze enginů a
  ne-referenční balíky patří jen do sbaleného archivu s výslovným označením.
- **Měření:** veřejné jsou zatím jen oMLX session na M5 Max 40c / 64 GB
  (Qwen4 4K 124,7; Qwen3.8-27B 4K 58,6; Gemma 4 4K 133,4; Muse Glimmer
  4K 91,6; Inkling 2 Mini 4K 107,4 tok/s). Basalt na RTX Sparku 64 GB a
  Gufo na Strix Halu 64 GB jsou otevřené mezery B11-01/B11-02 (Gufo 0.45.0).

## Hardwarová podobnost (`hw_skupina`)

- Zařízení se stejným čipem a propustností paměti mají v `data/zarizeni.yaml`
  společné `hw_skupina` a `hw_pozn` (co je stejné a co se liší: chlazení,
  power limit, velikost paměti, UMA carve-out). Skupiny jsou například
  GB10 128 GB, N1X 64/128 GB, M5 Max 40c 64/128 GB, gfx1151 64/128/192 GB.
- **Použití:** na stránkách zařízení zobrazit příbuzné konfigurace; čtenáři
  říct, že stejný model a balík na stejném čipu pojede obdobně, pokud se
  vejde. Rozdíl dělá hlavně throttling (notebook), menší paměť (64 GB vs
  128 GB) a chlazení.
- **Mez:** přenesené číslo je orientační očekávání, ne nové měření. V
  `data/mereni.yaml` zůstává číslo jen u zařízení, kde bylo skutečně
  naměřeno; chybějící měření na konkrétní konfiguraci je položka v
  `data/chybi.yaml`, ne dopočítaný řádek.

---

## 5. Technika

- Generátor: **Astro + Starlight** — stejná šablona jako OpenWork.cz.
  (11ty bylo zvažováno, ale záměr „stejná šablona jako OpenWork“ převážil.)
- **Node 22+** je potřeba pro build. **Python 3.12+** doporučujeme na
  pomocné skripty agenta, měření, zpracování dat a práci s modely
  (Basalt, Gufo, oMLX, convertory). Není potřeba pro samotný běh webu.
- Výstup: čistě statický web, žádný JavaScript, který není nutný.
  Povolené výjimky: vyhledávání (Pagefind, součást Starlightu), filtr tabulek,
  kalkulačka — vše musí fungovat i bez JS, jen s omezenou funkcí.
- Obsah v Markdownu/MDX, data v YAML/JSON. Jeden zdroj pravdy pro každou entitu.
- Žádné webfonty ze zahraničních serverů; systémové písmo.
- Žádné rastrové obrázky jako dekorace. Grafika jen inline SVG, tabulky,
  nebo skutečný screenshot, pokud je nezbytný.
- Odkazy mimo web vždy `target="_blank"` + `rel="noopener noreferrer"`
  (v Markdownu řeší `rehype-external-links`).
- **Odkazy na model weights (Hugging Face)** jsou povolené jen
  informativně: odkaz na model card, ne na přímé stahování, bez
  affiliate a bez doporučení. U každého musí být vymezení
  odpovědnosti — web váhy nehostuje, neověřuje jejich obsah ani
  bezpečnost a za použití odpovídá provozovatel. U abliterovaných
  modelů navíc věta, že model nemá zábrany. Datum kontroly odkazu
  patří do zdrojů.
- **Slovník je samostatná kategorie** `/slovnik/` se skupinami (výkon,
  software, paměť, provoz). Každý pojem má vlastní stránku. Pojmy se
  prolinkují automaticky: první výskyt na stránce dostane odkaz
  (plugin `rehypeSlovnik` v `astro.config.mjs`). Nikdo nesmí muset
  hádat, co zkratka znamená.
- **Menu má nejvýš 3–4 úrovně.** Slovník → skupina → pojem. Hlubší
  členění se řeší obsahem stránky, ne další úrovní menu.
- Každá stránka s proměnlivými údaji má frontmatter `last_verified`;
  šablona ho zobrazuje pod nadpisem (override `PageTitle`).
- Přístupnost: kontrast WCAG AA, ovladatelné klávesnicí, sémantické HTML.

### 5.1 Repozitáře a publikace

**Jedno zdrojové repo, dvě mutace ve složkách, dvě domény.**

- **Zdrojový repo `Staticke-weby/LOCALinference.cz`** — celý web: společná
  data, obsah i obě mutace v `sites/cz/` a (později) `sites/eu/`. Repo není
  skryté, zdroj je veřejný.
- **CZ:** workflow `nasazeni-cz.yml` postaví `sites/cz/dist` a pošle ho
  jako Pages artifact. Na web jde jen výstup, nikdy zdroj ani `node_modules`.
- **EN:** až vznikne `sites/eu`, workflow v repu
  `Staticke-weby/LOCALinference.eu` si stáhne **veřejný** repo `.cz`,
  postaví `sites/eu` a nasadí výstup na vlastní GitHub Pages. Repo
  `.eu` obsahuje jen workflow a CNAME, žádný zdroj. Nepotřebuje PAT
  ani deploy key. Workflow `nasazeni-eu.yml` v `.cz` se při tom
  odstraní.
- **Proč jedno repo:** data o zařízeních, cenách a měřeních jsou společná.
  Jeden zdroj pravdy znamená, že si CZ a EN nemohou začít odporovat.
- **Domény:** `www.localinference.cz` a `www.localinference.eu`, obě
  v Pages nastavení repa, které je publikuje.
- **CZ a EN běží samostatně.** Mutace se navzájem neprolinkují: žádné
  `hreflang`, žádný přepínač jazyka v hlavičce ani patičce a žádné
  odkazy z textu jedné mutace na druhou. Každá má vlastní kanonickou
  URL, vlastní sitemapu a vlastní návštěvnost. Důvod je SEO: propojený
  pár se chová jako duplicitní obsah a Google z něj část zahodí.
- CZ je výchozí a vzniká první. EN se přidá po stabilizaci obsahu.

---

## 6. SEO

- Každá stránka: výstižný `title` s hledaným termínem, `description`,
  jeden H1, klíčová slova v podnadpisech.
- Hledané termíny: „lokální AI“, „lokální modely“, „AI na vlastním počítači“,
  „DGX Spark“, „Strix Halo“, „RTX Spark“, „kolik stojí lokální AI“,
  „Qwen4-35B-A3B“, „Qwen3.8-27B“, „Gemma 4 26B A4B“, „Mistral 5 Nano“,
  „Muse Glimmer 1.5 30B“, „Inkling 2 Mini“, „Qwen3.8 Flash Next“,
  „64 GB unified paměť“, „128 GB unified paměť“,
  „Basalt“, „Gufo“, „oMLX“, „jak rychle běží lokální model“.
- Interní prolinkování mezi zařízením, modelem a vysvětlením rychlosti.
- Žádné přeplňování klíčovými slovy na úkor čitelnosti.

---

## 7. Postup práce

1. **Nejdřív obsah, potom web.** Texty vznikají jako Markdown v
   `sites/cz/src/content/docs/`; šablony jsou v `obsah/_sablony/`.
   Web se staví z těchto souborů, ne z kopie.
2. Pracuj po stránkách, každou dotáhni do konce (text + data + zdroje).
3. Po každé větší dávce stručně shrň, co je hotové a co zbývá.
4. Nejednoznačnost řeš rozumně a zapiš do `poznamky-agenta.md`; neptej se
   na každou drobnost.
5. Hotovou stránku zkontroluj: fakta, datum, odkazy, čeština, build.

---

## 8. Otevřené otázky

- [DOPLNIT: značka a titulek webu — „Local Inference“ vs. český název]
- [x] GitHub organizace: **Staticke-weby** —
      `LOCALinference.cz` (zdroj + build) a `LOCALinference.eu` (EN, později).
      Publikace přes GitHub Actions artifact, ne přes commit do výstupní větve.
- [x] Provozovatel: **ESHOpino s.r.o.**, Roháčova 145/14, 130 00 Praha 3,
      IČO 03223485, DIČ CZ03223485 — viz `/o-webu/pravni/`.
- [DOPLNIT: kontaktní e-mail pro veřejnost]
- [x] Analytics: **Umami** (`https://navstevnost.pikapod.net/script.js`),
      bez cookies. CZ `data-website-id` =
      `0f31f779-c9bd-4e31-9745-19b8b425be0b`, EN =
      `94da2420-aa54-4b76-a614-ca06835a2138`. Skript je v `head`
      `astro.config.mjs`; EN ID se vloží při vzniku `sites/eu`.
- [x] Strategie od 26. 12. 2026: tři referenční enginy (Basalt / Gufo /
      oMLX), jen upstream Basalt, multi-modelový katalog, bez YouTube
      pipeline. Rozhodnutí R1–R6 a plán migrace: `plan-nove-strategie.md`,
      ověření: `overeni-nove-strategie.md`.
- Vlastní měření: **ne** — data přebíráme a interpretujeme (viz `o-webu/metodika`).
