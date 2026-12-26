---
title: "Co nevíme: mezery v datech o lokální AI"
description: "Veřejný seznam toho, co u lokálních modelů a referenčních enginů chybí: Basalt 0.11 na DGX Spark, RTX Spark bez měření, Halogen 0.24.2, oMLX referenční balík."
last_verified: 2026-12-26
sidebar:
  order: 2
---

Nemáme laboratoř, a tak je poctivé říct i to, co nevíme. Tato stránka je
veřejný seznam mezer. Zároveň je zadání pro komunitu: pokud máte některé
zařízení a chuť měřit, tady je přesně vidět, co by pomohlo.

> **Proč to zveřejňujeme:** web, který přizná mezery, je důvěryhodnější než
> web, který má na všechno jedno číslo. A čtenář vidí, kde je závěr pevný
> a kde stojí na výpočtu.

## Mezery referenčních enginů (26. 12. 2026)

Od přechodu na tři referenční enginy (Basalt / Halogen / oMLX) jsou
největší mezery tyto:

| Oblast | Co chybí | Proč to vadí | Priorita |
|---|---|---|---|
| **Basalt 0.11.0 na DGX Spark** | aktuální měření Qwen3.8 Flash Next | stávající komunitní běhy jsou z v0.6.1/0.6.2, verze mění výkon | vysoká |
| **Basalt na RTX Spark mini/notebook** | upstream komunitní běh Qwen3.8 FN | čísla forků nejsou referenční data | vysoká |
| **Halogen 0.24.2 na Strix Halo** | potvrzení výrobních čísel | publikovaná čísla jsou z 0.20.7 | vysoká |
| **Halogen 0.24.2 na Gorgon Halo** | nezávislé měření | dostupný je jen test 0.20.7 (Petronella) | střední |
| **oMLX referenční balík `oQ4e-mtp`** | změřená matice metrik na M5 Max 128 GB | bez zvoleného balíku se čísla hýbou 60–113 tok/s | vysoká |
| **Další modely** | Qwen4-35B-A3B, Qwen3.8-27B na všech platformách | katalog je multi-modelový | střední |
| **TTFT / souběžnost / 128k** | jednotná matice pro Basalt, Halogen, oMLX | chybí decode @128k a agregát při 4 streamech | střední |

## Hlavní mezery v datech o lokální AI

| Oblast | Co chybí | Proč to vadí | Priorita |
|---|---|---|---|
| **Souběžnost 4+** | agregát a tok/s na stream | většina reportů je single-stream | vysoká |
| **Dlouhý kontext** | 128k, 262k v jednotné matici | maximum v datasheetu nic neříká o praxi | vysoká |
| **Kvalita na 128k** | české a retrieval testy pro Qwen3.8 | benchmarky jsou anglické a značně závisí na úloze | vysoká |
| **Čeština** | srovnávací testy na českých úlohách | benchmarky v angličtině neřeknou vše | vysoká |
| **Vision** | reálné testy dokumentů a screenshotů | vision je výchozí, ale kvalita se liší | střední |
| **Hluk a příkon** | měření v zátěži | rozhoduje o použití v kanceláři/domácnosti | střední |
| **Generování obrázků** | časy na RTX Spark a Macu, ověřené licence | bez toho nejde říct, co je rychlé a co komerčně bezpečné | vysoká |
| **Generování videa a 3D** | časy na Strix Halo a Macu | video jsou minuty, ne sekundy; čtenář to musí vědět předem | střední |
| **Ceny v ČR/EU** | dostupnost, DPH, doprava | americká cena není česká cena | střední |

## Co by změnilo závěr o lokální AI

- **Druhý nezávislý zdroj** se stejným balíkem, verzí enginu a kontextem.
- **TTFT a prefill** na stejném promptu jako decode.
- **Měření při 4 souběžných** uživatelích, ne jen single-stream.
- **128k+ kontext** se stejnou kvantizací.
- **České úlohy** — shrnutí, extrakce, e-mail, kód, screenshot.

## Jak pomoct s daty o lokální AI

Pokud máte zařízení a chcete přispět měřením, pošlete:

- zařízení, model (+ verzi/revizi),
- referenční engine a verzi (Basalt / Halogen / oMLX),
- balík, kontext a souběžnost,
- fixturu (kód / próza / JSON / konverzace),
- TTFT, prefill, decode,
- nastavení (MTP/drafter, KV cache, prompt cache, thinking off),
- odkaz nebo raw log.

Bez těchto údajů měření nepřijmeme — nejsou to „drobnosti“, ale podmínka
srovnatelnosti. Podrobnosti jsou v [metodice](/o-webu/metodika/).

## Kudy dál

- [Metodika](/o-webu/metodika/) — jak data čteme a proč přiznáváme mezery.
- [Zdroje](/zdroje/zdroje/) — co sledujeme.
- [Jak čteme data](/zaciname/jak-cteme-data/) — TTFT, prefill a rozpětí.
- [Všechna měření](/zdroje/mereni/) — co je v datech.

## Zdroje

- [Metodika](/o-webu/metodika/)
- [Registr zdrojů](/zdroje/zdroje/)
- [Qwen3.8 Flash Next — model card](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)
