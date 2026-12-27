---
title: "Jak čteme data a měření"
description: "TTFT, prefill, decode, kontext a souběžnost. Jak čteme cizí měření, proč se rozcházejí a co znamenají pro denní použití."
last_verified: 2026-12-26
sidebar:
  label: Jak čteme data
  order: 3
---

Čísla o lokální AI nejsou srovnatelná, dokud neznáte podmínky. Stejný model
dá na stejném zařízení různá čísla podle kvantizace, enginu, MTP
a délky kontextu. Tato stránka vysvětluje, co které číslo znamená a jak
si je ověřit.

> **Nemáme laboratoř.** Data přebíráme z veřejných měření. Naše je
> interpretace, kontrola roofline a vysvětlení rozporů. Podrobnosti v
> [metodice](/o-webu/metodika/).

## Tři referenční enginy a vázání na verze

Od 26. 12. 2026 má každá platforma **jeden referenční engine** a k němu
vázaná čísla:

- **[Basalt](/enginy/basalt/)** pro NVIDIA (DGX Spark, RTX Spark),
- **[Gufo](/enginy/gufo/)** pro AMD gfx1151 (Strix Halo, Gorgon Halo),
- **[oMLX](/enginy/omlx/)** pro Apple Silicon (Mac Studio, MacBook Pro).

Číslo bez **verze enginu, verze nebo revize modelu, balíku a nastavení**
není v katalogu platné. Verze enginu mění výkon i o desítky procent
(např. Basalt mezi verzemi), proto se u každého měření uvádí konfigurace.
Srovnávat lze jen **v rámci platformy** (stejný engine a nastavení) nebo
jako „**doporučenou sestavu platformy**“ s vysvětlením rozdílu — ne
míchat čísla různých enginů v jedné tabulce.

## TTFT: čas do prvního tokenu u lokální AI

**[TTFT](/slovnik/vykon/ttft/)** (time to first token) je doba od odeslání zadání po první znak
odpovědi. Je to nejdůležitější číslo pro pocit z interaktivní práce.

TTFT ovlivňuje:

- **prefill** — zpracování celého promptu,
- fronta a načtení modelu,
- první token generování.

U krátkého promptu může být TTFT pod sekundu. U 32k dokumentu klidně
desítky sekund. Proto nikdy neporovnávejte TTFT bez délky promptu.

## Prefill: jak dlouho trvá zpracování promptu

**[Prefill](/slovnik/vykon/prefill/)** je rychlost, kterou model přečte a zpracuje váš prompt.
Měří se v tok/s vstupu. Je to jiná veličina než rychlost generování.

Příklad: prefill 1 200 tok/s znamená, že 32 000 tokenů trvá zhruba
27 sekund. To je celé TTFT, pokud není fronta. Prefill je často slabší
u malých zařízení než decode, a proto dlouhé dokumenty bolí víc než
dlouhé odpovědi.

## Decode: generování odpovědi

**[Decode](/slovnik/vykon/decode/)** je rychlost, kterou model vydává další tokeny. Měří se v tok/s
výstupu. Je to číslo, které většina lidí myslí, když se řekne „rychlost
modelu“.

Pro decode platí přibližně:

```
tok/s ≈ ([propustnost paměti](/slovnik/vykon/propustnost-pameti/) × efektivita) / (bajty na token)
bajty na token ≈ aktivní parametry × bajty na parametr
```

Více v [roofline](/rychlost/roofline/).

## Kontext u lokální AI: maximum, doporučení a realita

U každého modelu rozlišujeme tři čísla ([kontext](/slovnik/pamet/kontext/) v [KV cache](/slovnik/pamet/kv-cache/)):

- **nativní maximum** — co model zvládne na papíře (např. 262k),
- **doporučený provozní kontext** — kde je rozumný kompromis kvality
  a rychlosti,
- **reálný kontext na zařízení** — co se vejde do KV cache spolu
  s ostatními uživateli.

Maximum není doporučení. Dlouhý kontext snižuje rychlost a bere paměť
souběžným streamům. Jeden 200k request může vytlačit ostatní.

## [Souběžnost](/slovnik/vykon/soubeznost/): kolik lidí to obslouží

Souběžnost není totéž jako počet slotů v KV cache. Výrobce může uvést
16 slotů, ale provozní strop je nižší kvůli prefill interference, tail
latency a rezervě na výpadek.

Pro plánování platí:

- **chat** potřebuje zhruba 15–20 tok/s na stream,
- **agent** 5–10 tok/s,
- **batch** 1–2 tok/s,
- **TTFT** pro interaktivní práci pod 2 s.

Konkrétní čísla pro zařízení jsou `[DOPLNIT]`, dokud nejsou veřejná měření
(což je evidované v [Co nevíme](/zdroje/co-nevime/)).

## Proč se čísla rozcházejí

Když dva zdroje tvrdí něco jiného, obvykle nejde o chybu. Rozdíl dělá:

- kvantizace a balík (Basalt NVFP4-DQ6_K, Gufo UD-Q4_K_XL + DFlash2, oMLX oQ4e/oQ4h/oQ5e),
- engine a jeho verze (Basalt / Gufo / oMLX),
- MTP/drafter a počet draft tokenů,
- KV cache (int8, FP8, BF16),
- délka kontextu a souběžnost,
- teplota a power limit,
- definice „tok/s“ (s TTFT, bez TTFT, po prefillu, vážený průměr).

Proto u každého čísla uvádíme konfiguraci. Když chybí, je to mezera
v datech, ne odhad.

## Důvěryhodnost měření lokální AI

- **vysoká** — 2+ nezávislé zdroje se shodou,
- **střední** — jeden nezávislý nebo více komunitních,
- **nízká** — jediný komunitní nebo výrobcem udávaný údaj.

Jeden zdroj není důkaz, ani když je oficiální. Výrobce měří na nejlepší
konfiguraci; komunita zase často bez jednotné metodiky.

## Jak si měřit doma

Pokud chcete vlastní číslo:

1. Zvolte pevný prompt a pevnou kvantizaci (referenční balík platformy).
2. Změřte TTFT, prefill a decode zvlášť.
3. Uveďte engine, verzi, kontext, souběžnost a MTP.
4. Opakujte alespoň třikrát a berte medián.
5. Pro skripty použijte Python 3.12+ a oficiální nástroje
   (`basalt-bench` u Basaltu, vestavěné měření Gufa a oMLX).

## Kudy dál

- [Roofline](/rychlost/roofline/) — vzorec a příklady.
- [Metodika](/o-webu/metodika/) — jak přebíráme a srovnáváme data.
- [Co nevíme](/zdroje/co-nevime/) — kde data chybí.
- [Modely katalogu](/modely/) — konkrétní čísla podle modelu.
- [Qwen3.8 Flash Next](/modely/qwen3-8-flash-next/) — jeden ze sedmi modelů (legacy).
- [Mistral 5 Nano](/modely/mistral-5-nano/) — druhý model, který potřebuje 128 GB.
- [Všechna měření](/zdroje/mereni/) — převzaté tabulky s konfigurací a zdrojem.

## Zdroje

- [Basalt — GitHub (jesdga95/basalt)](https://github.com/jesdga95/basalt)
- [Gufo — výkonové parametry](https://gufo.blog/benchmarks)
- [oMLX — benchmarky](https://omlx.ai/benchmarks/performance)
- [NVIDIA DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) —
  specifikace.
