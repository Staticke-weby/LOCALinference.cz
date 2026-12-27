---
title: "Jak funguje lokální AI: váhy, kvantizace a tokeny"
description: "Proč lokální model potřebuje 64 nebo 128 GB paměti, co dělá kvantizace a proč rychlost nezávisí na počtu parametrů. Vysvětlení bez magie, s referenčními enginy."
last_verified: 2026-12-26
sidebar:
  label: Jak to funguje
  order: 2
---

Lokální AI není aplikace, kterou nainstalujete a ona „nějak funguje“.
Je to soubor vah, program (engine), který je načítá, a paměť, která je musí
udržet. Když pochopíte tyto tři věci, přestanou být čísla v tabulkách
záhadou.

> **Odkud jsou čísla:** Nemáme vlastní laboratoř. Čísla přebíráme
> z veřejných měření, model cardů a dokumentace. U každého důležitého údaje
> je zdroj; naše je interpretace a výpočet, ne měření.

## Co si odnést

- **Model je soubor vah.** Celý se musí vejít do paměti, jinak se část
  odkládá a rychlost spadne.
- **Kvantizace ho zmenší.** 4 bity jsou dnes standard pro lokální provoz.
- **Rychlost určuje propustnost paměti**, ne jen počet parametrů.
- **Na 64 GB se vejdou menší modely**; **128 GB** potřebují Qwen3.8 Flash
  Next (legacy) a Mistral 5 Nano včetně rozumného kontextu.
- **Engine rozhoduje:** každá platforma má jeden referenční — Basalt pro
  NVIDIA, Gufo pro AMD gfx1151, oMLX pro Apple Silicon.

## Model a váhy: jak funguje lokální AI

Když se řekne „model má 180 miliard parametrů“, znamená to, že v souboru
je 180 miliard čísel. Ta čísla se nazývají **váhy**. Určují, jak model
reaguje na vstup. Samotný soubor tedy není program — je to obrovská
natrénovaná tabulka.

Qwen3.8 Flash Next má 180 miliard parametrů celkem. Kdyby byl uložený
v plné přesnosti (16 bitů na parametr), vážil by přes 350 GB. To se na
běžné zařízení nevejde. Proto se používá kvantizace.

## Kvantizace: méně bitů, méně paměti

**[Kvantizace](/slovnik/software/kvantizace/)** znamená, že se každé číslo uloží s menší přesností.
Místo 16 bitů třeba 4 bity. Model je pak menší a rychleji se čte z paměti,
ale může mírně ztratit kvalitu.

| Formát | Přibližně bitů na parametr | Velikost 180B modelu | Kde se používá |
|---|---|---|---|
| FP16 | 16 | ~360 GB | trénink, servery |
| FP8 | 8 | ~180 GB | NVIDIA, větší stroje |
| NVFP4 (`NVFP4-DQ6_K`) | ~4,25–4,5 | ~101 GB | Basalt (DGX Spark, RTX Spark) |
| Gufo GGUF `UD-Q4_K_XL` | ~4,8 (Q4) | ~111 GB váhy + DFlash2 | Gufo (Strix/Gorgon Halo) |
| MLX `oQ4e-mtp` | 4,785 (vč. n-gram tabulky) | 100,3 GiB | oMLX (Mac Studio, MacBook Pro) |

Čím nižší přesnost, tím menší paměť a často vyšší rychlost. Zároveň ale
roste riziko, že model začne dělat chyby v jemných úlohách. U 4bitové
kvantizace se kvalita obvykle pozná až na vašich datech, ne na marketingu.

**Praktické pravidlo:** 4bitová kvantizace je dnes standard pro lokální
provoz. 8bitová dává smysl tam, kde je paměti dost a záleží na každém
procentu kvality. 16bitová je pro lokální krabici většinou nesmysl.
Každý z referenčních enginů má vlastní balík — viz
[Basalt](/enginy/basalt/), [Gufo](/enginy/gufo/) a
[oMLX](/enginy/omlx/).

## Proč se model musí vejít celý do paměti

Malá zařízení — [DGX Spark](/zarizeni/dgx-spark/), Strix Halo, RTX Spark — mají **unified paměť** ([unified memory](/slovnik/pamet/unified-memory/)).
Procesor a GPU sdílejí jeden velký bazén. Když se model do něj nevejde,
začne se část vah odkládat do pomalejší paměti nebo na disk. Rychlost
spadne řádově, často na jednotky tokenů za sekundu.

Menší modely katalogu ([Qwen4-35B-A3B](/modely/qwen4-35b-a3b/), Qwen3.8-27B, Gemma 4 26B A4B,
Muse Glimmer 1.5 30B a Inkling 2 Mini) se vejdou na **64 GB**
([64 GB zařízení](/zarizeni/64gb/)). Větší
model **Qwen3.8 Flash Next** (legacy) potřebuje kolem 101 GB na váhy
v NVFP4. Z 128 GB pak zbývá zhruba 27 GB na KV cache a aktivace.
Vejde se na 128 GB, na 64GB stroje ne. Stejně tak **[Mistral 5 Nano](/modely/mistral-5-nano/)**
potřebuje 128 GB. Menší zařízení do katalogu nezařazujeme.

## Paměť a výpočet: dvě úzká hrdla lokální AI

Lokální inference má dva odlišné režimy:

1. **[Prefill](/slovnik/vykon/prefill/)** — zpracování vstupu. Model musí přečíst celý prompt a spočítat
   pozornost. Tady rozhoduje **výpočetní výkon** (TFLOPS) a kvalita jader.
   Výsledkem je **TTFT** — čas do prvního tokenu.
2. **[Decode](/slovnik/vykon/decode/)** — generování odpovědi token po tokenu. Model při každém tokenu
   přečte všechny aktivní váhy. Tady rozhoduje **propustnost paměti** (GB/s).
   Výsledkem je **tok/s** — rychlost čtení.

Proto nestačí jedno číslo. Model může mít skvělé tok/s a přesto dlouho
čekat na první token, protože prompt byl dlouhý. A naopak: krátký prompt
odpoví rychle, ale dlouhé generování bude pomalé.

## Roofline: jediný vzorec, který to vysvětlí

Pro decode platí přibližně:

```
tok/s ≈ (propustnost paměti × efektivita) / (bajty přečtené na token)

bajty na token ≈ aktivní parametry × bajty na parametr
```

**Příklad: Qwen3.8 Flash Next na DGX Spark s Basaltem**

- 6 miliard aktivních parametrů, NVFP4 ≈ 4,25 bitů na parametr.
- 6 × 4,25 / 8 = **3,19 GB na token**.
- 273 GB/s / 3,19 GB = **85,6 tok/s teoreticky**.
- Doložené komunitní běhy Basaltu (`NVFP4-DQ6_K`, int8 KV) hlásí prózu
  **58,9–62,7 tok/s** (~69–73 % roofline) a vážený decode 90,3–101,6 tok/s
  (vážený průměr míchá JSON a konverzaci, kde MTP pomáhá víc — není to próza).

Rozdíl mezi čísly není fyzika, ale konfigurace: jiný balík, jiné MTP,
jiný workload a jiná délka běhu. Přesně proto u každého čísla uvádíme
podmínky a verzi enginu. Roofline říká, co je možné; měření říká, co
z toho daný setup skutečně dostane.

**Příklad: dense model se 70 miliardami parametrů**

- 70 miliard parametrů, 4 bity na parametr.
- 70 × 4 / 8 = **35 GB na token**.
- 273 GB/s / 35 GB = **7,8 tok/s teoreticky**.

Model se do paměti vejde, ale každý token vyžaduje přečtení celých 35 GB.
To je fyzikální limit, ne špatné nastavení. Proto jsou dnes na těchto
zařízeních zajímavé jen řídké MoE modely — a pro dense modely je
[Qwen3.8-27B](/modely/qwen3-8-27b/) kompromis s malým otiskem, ne náhrada
MoE modelů, jako jsou Qwen4-35B-A3B nebo Qwen3.8 Flash Next.

## Kontext a KV cache: kolik paměti zabere

**Kontext** je historie konverzace, kterou si model pamatuje. Ukládá se
do **[KV cache](/slovnik/pamet/kv-cache/)**. Čím delší kontext, tím větší cache — a tím méně paměti
zbývá na další uživatele.

Na DGX Spark zbývá po načtení Qwen3.8 Flash Next zhruba 27 GB. To stačí
na krátké kontexty a několik souběžných streamů. Jeden 200k tokenový
request ale vezme většinu paměti a ostatní vytlačí. Proto je potřeba
dlouhý kontext plánovat zvlášť, ne jen „přidat uživatele“.

**Maximum není doporučení.** 262 tisíc tokenů je strop modelu, ne provozní
bod. Kvalita i rychlost jsou nejlepší na kratším kontextu. U těchto zařízení
je strop většinou 262k; pro náročný provoz s dlouhými dokumenty je zajímavé
pásmo 128k a výš, zatímco pod 128k se většinou bavíme o chatu a běžných
úlohách. Vždy proto uváděj, na kolika tocích bylo měření a jaká byla
souběžnost.

## Thinking režim: proč model přemýšlí a co to dělá s rychlostí

Některé modely generují nejdřív skryté **reasoning tokeny** a teprve pak
viditelnou odpověď. Uživatel vidí „70 tok/s“, ale čeká třeba 20 sekund,
než se objeví první smysluplná věta.

Pro denní použití je proto důležitější **čas do dokončení úlohy**, ne
maximální tok/s. Agentní úloha, která potřebuje 5 000 reasoning tokenů,
je na 40 tok/s hotová za dvě minuty. Stejná úloha na 70 tok/s za minutu
a čtvrt. Rozdíl je znát, ale obojí je použitelné. Referenční měření
počítají s **thinking off**.

## Co z toho plyne pro výběr 64 nebo 128GB AI boxu

- **64 GB** stačí na pět menších modelů katalogu (Qwen4-35B-A3B,
  Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer 1.5 30B, Inkling 2 Mini) —
  na [Mac Studiu 64 GB](/zarizeni/mac-studio-64/),
  [MacBooku Pro 64 GB](/zarizeni/macbook-pro-64/),
  [RTX Sparku mini 64 GB](/zarizeni/rtx-spark-mini-64/),
  [RTX Sparku notebook 64 GB](/zarizeni/rtx-spark-notebook-64/) a
  [GMKtec EVO-X2 64 GB (Strix Halo)](/zarizeni/strix-halo-64/).
  **128 GB** potřebují Qwen3.8 Flash Next (legacy) a Mistral 5 Nano.
- **MoE s malým počtem aktivních parametrů** je jediná cesta, jak na
  omezené propustnosti paměti dostat rozumnou kvalitu i rychlost.
- **4bitová kvantizace** je standard; kvalitu si ověřte na svých úlohách.
- **TTFT a prefill** sledujte stejně jako tok/s. Dlouhý prompt bolí víc
  než pomalé generování.
- **Kontext a souběžnost** se navzájem vytlačují. Jeden dlouhý request
  není totéž jako mnoho krátkých.
- **Referenční engine platformy** určuje, co je doložené: Basalt,
  Gufo, nebo oMLX.

## Slovník pojmů

| Pojem | Jednoduše |
|---|---|
| **Váhy** | Naučená čísla modelu. Celý soubor se musí vejít do paměti. |
| **Kvantizace** | Zmenšení vah za cenu mírné ztráty kvality. |
| **Token** | Kus textu, zhruba slovo nebo jeho část. |
| **Kontext** | Kolik textu si model pamatuje najednou. |
| **Tok/s** | Kolik tokenů model vygeneruje za sekundu. |
| **TTFT** | Jak dlouho čekáte na první token. |
| **Prefill** | Zpracování vstupu před generováním odpovědi. |
| **KV cache** | Paměť pro kontext; roste s délkou a bere místo vedle vah. |
| **MoE** | Model, který na každý token aktivuje jen část expertů. |
| **Unified memory** | Paměť společná pro procesor a GPU. |

## Kudy dál

- [Proč jsou dnes zajímavé jen MoE modely](/modely/proc-moe/) — aktivní
  parametry a konec dense modelů na malých krabicích.
- [Jak čteme data a měření](/zaciname/jak-cteme-data/) — TTFT, prefill a souběžnost
  v praxi.
- [Roofline kalkulačka](/rychlost/roofline/) — spočítejte si výpočet pro
  svoje zařízení.
- [Modely katalogu](/modely/) — sedm modelů a jejich skutečné nároky.
- [Qwen3.8 Flash Next](/modely/qwen3-8-flash-next/) — jeden ze sedmi
  modelů (legacy) a jeho nároky.
- [Basalt](/enginy/basalt/), [Gufo](/enginy/gufo/), [oMLX](/enginy/omlx/) — referenční enginy.

## Zdroje

- [Qwen3.8 Flash Next — model card](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) —
  architektura, parametry, kontext.
- [Basalt — GitHub (jesdga95/basalt)](https://github.com/jesdga95/basalt) —
  balíky a komunitní běhy.
- [Gufo — GitHub (gufo-org/gufo)](https://github.com/gufo-org/gufo) —
  konfigurace a měření.
- [oMLX — GitHub (jundot/omlx)](https://github.com/jundot/omlx) —
  oQ kvantizace a benchmarky.
- [NVIDIA DGX Spark](https://www.nvidia.com/) — 128 GB unified paměti,
  273 GB/s.
