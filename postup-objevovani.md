# Jak hledat nové věci a obohacovat web

*Postup pro objevování nových zařízení, modelů a témat. Není to totéž jako
[registr mezer](data/chybi.yaml): ten řeší, co na webu chybí. Tady jde o to,
co na webu ještě vůbec není.*

## Dva seznamy, které se nepletou

| Seznam | Otázka | Příklad |
|---|---|---|
| `data/objevy.yaml` | Máme to vůbec zařadit? | Nový 128GB box, nový model, nové téma |
| `data/chybi.yaml` | Co u zařazeného chybí? | Chybí cena, čas, licence, měření |

Kandidát se nejdřív zapíše do **objevů**. Teprve když projde filtrem a
rozhodneme se ho zařadit, vznikne z něj stránka nebo položka v katalogu.
A když je zařazený, ale chybí mu data, založí se položka v **registru mezer**.

## Kde hledat

| Zdroj | Co z něj teče | Frekvence |
|---|---|---|
| [Hugging Face trending](https://huggingface.co/models?sort=trending) | nové modely, licence, model cards, balíky | týdně |
| [Qwen blog](https://qwen.ai/blog) a model cards na HF | nové verze modelů, které už v katalogu jsou | týdně |
| Releases, changelog a seznamy modelů referenčních enginů | **Basalt** (`docs/models/index.md`, releases), **oMLX** (releases, oQ supported models), **Halogen** (README, changelog, tagy) | týdně |
| Vlastní nástroj [Dropcord](https://dropcord.localinference.eu/) | releases na GitHubu, verze, funkce, testované enginy, bezpečnost (`dropcord-*` v `data/zdroje.yaml`) | týdně |
| [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/) | komunitní měření, zkušenosti, varování | týdně |
| GitHub trending a releases | nástroje, ComfyUI a generativní ekosystém | týdně |
| NVIDIA, AMD, OEM stránky | nová zařízení se 128 GB+ | měsíčně |
| Alza, CZC, Mironet | české ceny a dostupnost | týdně |
| [InferenceX](https://inferencex.semianalysis.com/), [LocalAgentBoard](https://localagentboard.com/) | nezávislé inference benchmarky | měsíčně |
| Google Search Console | dotazy, na které web neodpovídá | měsíčně |
| Diskuze, e-maily, dotazy čtenářů | témata a nejasnosti | průběžně |

**Externí recenze zařízení nevyhledáváme ani nesledujeme** — recenzní weby
a recenzní Google News feedy se do tabulky ani do `data/zdroje.yaml`
nepřidávají. Bývají zastaralé vůči současným referenčním enginům. Pro nová
data o zařízeních bereme oficiální dokumentaci výrobců a OEM, releases
a benchmarky referenčních enginů, InferenceX / LocalAgentBoard a komunitní
měření s uvedenou konfigurací.

Nový zdroj se do této tabulky přidá jen tehdy, když je jasné, **co z něj
na web teče**. Zároveň se zapíše do `data/zdroje.yaml`.

## Sledování nových modelů: podpora v enginech a rychlosti na zařízeních

Nový model se sleduje ve **třech vrstvách** a každá se zapisuje zvlášť:

1. **Je venku a co to je** — datum, model card (Hugging Face / blog výrobce),
   licence (včetně licence základního modelu), parametry celkem/aktivní,
   nativní a doporučený kontext, vision/modality, velikost vah.
2. **Jak ho už zpracovaly referenční enginy** — matice Basalt / Halogen /
   oMLX: `ano/ne`, balík (název a velikost), minimální verze enginu a datum
   ověření. Zdroje: `basalt-models-docs` (`docs/models/index.md`),
   `basalt-models-json`, `halogen-readme` + `docs/performance.md` a changelog,
   `omlx-benchmarks` + releases. Když engines model ještě nemají, je to
   kandidát v `data/objevy.yaml`, ne stránka v katalogu.
3. **Rychlosti na cílových zařízeních** — hledají se jen běhy na zařízeních
   katalogu (DGX Spark/GB10, RTX Spark N1X, Strix/Gorgon Halo, M5 Max 64/128
   GB) s referenčním enginem, verzí, balíkem, kontextem, fixturou a zdrojem.
   Běhy na desktopových RTX 5090/5080, cloudových GPU nebo non-referenčních
   enginech se do katalogu nepřenášejí; mohou být jen poznámka v kandidátovi.
   Chybějící měření se zapíše do `data/chybi.yaml`.

### Hardwarová podobnost (`hw_skupina`)

Zařízení se stejným čipem a propustností paměti mají v `data/zarizeni.yaml`
společnou `hw_skupinu` (např. GB10 řada, N1X 64/128 GB, M5 Max 40c 64/128 GB,
gfx1151 64/128/192 GB). Díky tomu lze:

- na stránkách zařízení zobrazit příbuzné konfigurace a jejich `hw_pozn`
  (čím se liší: chlazení, power limit, velikost paměti, UMA carve-out),
- **orientačně** přenést očekávání rychlosti: stejný model a balík na stejném
  čipu pojede podobně, pokud se vejde; notebook nebo menší paměť může být
  pomalejší nebo mít menší kontext/souběžnost,
- ve `data/mereni.yaml` ale vždy nechat číslo jen u zařízení, kde bylo
  skutečně naměřeno. Přenesené číslo je `orientační odhad`, ne nový záznam
  měření; chybí-li měření na konfiguraci, zůstává otevřená mezera.

## Rytmus

- **Týdně 30 minut** — projít trending, Qwen blog, seznamy modelů a releases
  Basaltu/Halogenu/oMLX a r/LocalLLaMA. Cílem je zachytit nové modely a jejich
  podporu v enginech, ne je hned zpracovat.
- **Měsíčně 60 minut** — OEM stránky, české ceny, nová měření na cílových
  zařízeních, Search Console. Zapsat změny a rozhodnout, co jde do další
  dávky.
- **Čtvrtletně** — projít `data/objevy.yaml`, zahodit staré kandidáty a
  zkontrolovat, jestli některý zdroj nevyschl nebo nezměnil URL.

## Týdenní rutina

1. Otevřít pět zdrojů z tabulky výše.
2. Každý nápad, který vypadá jako rozšíření webu, zapsat do `data/objevy.yaml`
   jako `stav: novy`. Neposuzovat hned.
3. U každého kandidáta vyplnit `typ`, `nazev`, `url`, `proc`.
4. Projít staré `novy` a `posuzuje-se`; co je starší než měsíc, rozhodnout.
5. Spustit `npm run objevy` a zkontrolovat, že seznam dává smysl.
6. Až po triage založit položku v `data/chybi.yaml` nebo stránku.

## Filtr: co na web patří

Tvrdá pravidla z `AGENTS.md`:

- **Jen hotová zařízení se 64 GB a více unified paměti.** 64GB tier je jen
  pro menší modely katalogu; Qwen3.8 Flash Next a Mistral 5 Nano potřebují
  128 GB. Žádné whiteboxy, racky ani modely na dvou boxech.
- **Katalogové modely:** kterýkoli model snadno dostupný s alespoň jedním
  referenčním enginem (Basalt / Halogen / oMLX), který se vejde na 64 GB
  (menší modely) nebo 128 GB zařízení včetně KV cache. U kandidáta ověřit
  matici podpory ve všech třech enginech (ano/ne + balík + minimální verze
  enginu) a veřejné rychlosti na cílových zařízeních; kde nejsou, zapsat
  mezeru. Katalog je multi-modelový (sedm modelů): na 64 GB pět menších
  modelů, na 128 GB všechny včetně Qwen3.8 Flash Next (legacy) a Mistral 5
  Nano. Žádný model není výchozí benchmark použitelnosti.
- **Ostatní enginy (Ollama, LM Studio, vLLM, llama.cpp, TensorFold, forky…)
  nejsou referenční.** Web je může vysvětlit ve slovníku, ale nedoporučuje je
  a nedává z nich čísla do katalogu.
- **Externí recenze zařízení nehledáme.** Odkazy na recenzní weby nejsou
  zdrojem ani inspirací pro nová data; fyzikální parametry bereme z oficiální
  dokumentace a měření výrobců nebo referenčních enginů.
- **Generativní modely** mají vlastní databázi a vlastní pravidla (licence,
  nároky, rychlost).
- **Musí se vejít na jedno zařízení** včetně KV cache a rozumného kontextu.
- **Každé tvrzení má veřejný zdroj s datem.** Vlastní měření neděláme.

Když kandidát některé pravidlo nesplňuje, patří do `zamitnuto` s důvodem.
Ne do šuplíku.

## Čtyři otázky triage

1. **Patří to na web?** Projde filtrem výše?
2. **Je to nové?** Nemáme to už v katalogu, v tématech nebo v registru?
3. **Dá se to doložit?** Existuje veřejný zdroj, ideálně dva?
4. **Má to pro čtenáře hodnotu?** Pomůže mu vybrat, spustit nebo pochopit?

Když je odpověď na první tři „ano“ a na čtvrtou „nevím“, je to téma pro
provozovatele, ne pro automatické zařazení.

## Rozhodovací strom

```
Nový nápad
  ├─ zařízení ≥64 GB, turnkey? ── ne → zamítnout
  │     └─ ano → nová OEM varianta / 64GB nebo 128GB tier → stránka zařízení
  ├─ LLM? ── ano → podporuje ho alespoň jeden referenční engine (Basalt /
  │                Halogen / oMLX) a vejde se na 64 GB (menší) nebo 128 GB?
  │     ├─ ne → zamítnout (nebo jen výklad mimo katalog)
  │     └─ ano → data/modely.yaml (balíky, podpora, stránka) + měření
  │                na cílových zařízeních; chybějící → data/chybi.yaml
  ├─ generativní model? ── ano → data/generativni-modely.yaml + licence
  ├─ referenční engine / jeho nová verze? ── ano → ověřit, které modely
  │     a metriky se mění; data/enginy.yaml, data/mereni.yaml, changelog
  ├─ téma nebo dotaz? ── ano → data/temata.yaml
  └─ zdroj? ── ano → data/zdroje.yaml + co z něj sledujeme
```

## Kam co zapsat

| Kandidát | Kam | Co dál |
|---|---|---|
| Zařízení | `data/objevy.yaml`, po schválení `data/zarizeni.yaml` | stránka, cena, referenční engine, měření |
| Generativní model | `data/objevy.yaml`, po schválení `data/generativni-modely.yaml` | licence, nároky, čas |
| Nový model nebo nová verze modelu | `data/objevy.yaml`, po schválení `data/modely.yaml` | model card, balíky pro Basalt/Halogen/oMLX, matice podpory, měření, changelog |
| Nová verze referenčního enginu | `data/enginy.yaml`, `data/mereni.yaml` | changelog, reverifikace čísel, `zmeny.yaml` |
| Téma | `data/temata.yaml` | stránka, interní odkazy |
| Zdroj | `data/zdroje.yaml` | co sledovat, frekvence |
| Měření | `data/mereni.yaml` | referenční engine + verze, model + revize, balík, fixtura, konfigurace, důvěryhodnost |

## Jak vypadá dobrý záznam

```yaml
- id: O-002
  datum: 2026-11-12
  typ: zarizeni
  nazev: "Nový 128GB box"
  url: https://vyrobce.example/produkt
  proc: "Chybí nám levnější varianta se 128 GB."
  stav: novy
  poznamka: "Ověřit českou cenu a dostupnost."
```

U zamítnutého kandidáta vždy `duvod`, aby se stejný nápad za půl roku
neřešil znovu.

## Publikace nové věci

1. Data do `data/*.yaml` s `zdroj`, `overeno` a typem údaje.
2. Stránka podle šablony v `AGENTS.md`.
3. Interní odkazy z existujících stránek (zařízení, model, slovník).
4. Zdroj do `data/zdroje.yaml`.
5. Zápis do `data/zmeny.yaml`.
6. `npm run check`, build, kontrola odkazu.
7. V `data/objevy.yaml` přepnout na `prevzato`.

## Kdy kandidáta zamítnout

- Je pod 64 GB (nebo 64 GB tier nezvládá žádný katalogový model), whitebox, rack nebo cloud.
- Vyžaduje pool, tensor parallel mezi boxy nebo offload.
- Je to dense model, který na boxu poběží nepoužitelně.
- Model nepodporuje žádný referenční engine (Basalt / Halogen / oMLX) nebo je
  jen pro starý engine.
- Nemá veřejný zdroj nebo jen marketingové číslo.
- Je to historický model, který nemá co říct dnešnímu čtenáři.
- Je to novinka, která se netýká lokálního provozu.

## Měsíční kontrola

- Kolik kandidátů přibylo a kolik se jich zařadilo?
- Neopakují se zamítnuté nápady? Pokud ano, chybí důvod.
- Nejsou v `data/objevy.yaml` položky starší než měsíc bez rozhodnutí?
- Nevyšel nový zdroj, který by měl být v `data/zdroje.yaml`?

## Kudy dál

- [Registr mezer](data/chybi.yaml) — co u zařazených věcí chybí.
- [Aktualizace dat](aktualizace.md) — jak se mění ceny a měření.
- [Zdroje](/zdroje/zdroje/) — co sledujeme a proč.
- [Metodika](/o-webu/metodika/) — jak ověřujeme čísla.

*Stav k 26. 12. 2026.*
