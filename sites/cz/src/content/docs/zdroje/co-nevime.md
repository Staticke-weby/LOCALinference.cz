---
title: "Co nevíme: mezery v datech o lokální AI"
description: "Veřejný seznam toho, co u lokálních modelů a referenčních enginů chybí: Basalt 0.11 na DGX Spark, RTX Spark bez měření, Halogen 0.24.2, oMLX referenční balík a 64GB tier."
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

Od přechodu na tři referenční enginy (Basalt / Halogen / oMLX) jsou po
doplnění dat oMLX 0.8.9 největší mezery tyto — u Basaltu 0.11.0 referenční
běh v `NVFP4-DQ6_K` stále chybí (existuje jen IQ2_XS).
Interní registr všech mezer je v `data/chybi.yaml`; níže je jeho veřejný výběr.

| Oblast | Co chybí | Proč to vadí | Priorita |
|---|---|---|---|
| **Basalt 0.11.0 na DGX Spark** | referenční balík `NVFP4-DQ6_K` (první běh 0.11.0 je jen v IQ2_XS) a běhy 0.11 pro Qwen4-35B-A3B, Qwen3.8-27B a další modely | verze mění výkon a non-referenční kvant nejde srovnávat 1:1 | vysoká |
| **Basalt na RTX Spark mini/notebook** | upstream komunitní běh v aktuální 0.11.0 v referenčním balíku | jediný starší běh na notebooku je Mistral 5 Nano 0.9.0 (MXFP4, archiv); čísla forků nejsou referenční data | vysoká |
| **Halogen 0.24.2 na Strix Halo** | potvrzení výrobních čísel | nezávislý test Pondhouse je z 0.23.4, výrobní čísla z 0.20.7–0.22.0 (archiv) | vysoká |
| **Halogen 0.24.2 na Gorgon Halo** | nezávislé měření | dostupný je jen test 0.20.7 (Petronella, archiv) | střední |
| **oMLX 0.8.9 na M5 Max 128 GB** | aktuální matice pro Qwen3.8 FN, Qwen4, Qwen3.8-27B, Mistral 5 Nano, Muse Glimmer 1.5 30B a Inkling 2 Mini je doplněná; chybí Gemma 4 26B A4B (jen 0.8.6rc2) a širší TTFT/souběžnostní matice | bez zvoleného balíku se čísla hýbou 60–113 tok/s; jednotlivé session mají různé zrychlení | střední |
| **Další modely** | Gemma 4 26B A4B (Basalt GB10, oMLX 0.8.9); kandidáti Hy4-flash, Hy4.1-flash, ERNIE-5.5-Flash, GLM-5.3-Flash, DeepSeek-V4.1-Flash a MiniMax M3 — sleduje se podpora v enginech a rychlosti na cílových zařízeních | katalog je multi-modelový; u kandidátů chybí model card, licence nebo měření na GB10/N1X/Strix/M5, u některých i Published balík | střední |
| **TTFT / souběžnost / 128k** | jednotná matice pro Basalt, Halogen, oMLX | Pondhouse přidal 4 a 8 uživatelů a 131k prefill u Halogenu, chybí ale decode @128k a agregát při 4+ streamech v jednotné konfiguraci | střední |
| **64 GB tier** | Basalt na RTX Sparku 64 GB, Halogen na Strix Halu 64 GB a vlastní měření MacBook Pro 64 GB | 64 GB je jen pro pět menších modelů (Qwen4-35B-A3B, Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer 1.5 30B, Inkling 2 Mini); Qwen3.8 Flash Next a Mistral 5 Nano zůstávají na 128 GB | vysoká |

### Co chybí na 64 GB

**Přenášení podle hardwaru:** u zařízení se stejnou `hw_skupinou` (stejný
čip a propustnost paměti) lze čekat obdobné rychlosti modelu, který se
vejde — např. Mac Studio 64 GB → MacBook Pro 64 GB, RTX Spark mini 64 GB →
notebook 64 GB, GMKtec EVO-X2 64 GB → Strix Halo 128 GB. Je to jen
orientační očekávání: měření zůstává u skutečně testovaného zařízení a
rozdíly dělá throttling, chlazení a menší paměť. Chybějící měření na
konkrétní konfiguraci jsou níže.

**64 GB tier** ([64 GB zařízení](/zarizeni/64gb/)) je jen pro pět
menších modelů; Qwen3.8 Flash Next a Mistral 5 Nano zůstávají na
**128 GB**. Měření na 64 GB jsou zatím jen komunitní oMLX session na
M5 Max 40c, chybí:

- **Basalt na RTX Sparku 64 GB** (mini i notebook) — žádný veřejný
  upstream běh.
- **Halogen na Strix Halu 64 GB** (GMKtec EVO-X2) — výrobce měřil na
  128GB strojích.
- **Vlastní měření MacBook Pro 64 GB** — v notebooku s throttlingem
  nejsou čísla pro 64GB konfiguraci.
- **oMLX 0.8.9 u Gemma 4 26B A4B** — existuje jen session 0.8.6rc2 na
  64 GB; pro 0.8.9 číslo chybí.

## Hlavní mezery v datech o lokální AI

| Oblast | Co chybí | Proč to vadí | Priorita |
|---|---|---|---|
| **Souběžnost 4+** | agregát a tok/s na stream | většina reportů je single-stream | vysoká |
| **Dlouhý kontext** | 128k, 262k v jednotné matici | maximum v datasheetu nic neříká o praxi | vysoká |
| **Kvalita na 128k** | české a retrieval testy pro modely katalogu (Qwen3.8 Flash Next, Qwen4-35B-A3B, Qwen3.8-27B a další) | benchmarky jsou anglické a značně závisí na úloze | vysoká |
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
- [Registr zdrojů (interní přehled v data/zdroje.yaml)](https://github.com/Staticke-weby/LOCALinference.cz/blob/main/data/zdroje.yaml) — co, kde a jak často se kontroluje.
- [Registr mezer (interní data/chybi.yaml)](https://github.com/Staticke-weby/LOCALinference.cz/blob/main/data/chybi.yaml) — všechny otevřené i uzavřené mezery.

## Zdroje

- [Metodika](/o-webu/metodika/)
- [Registr zdrojů](/zdroje/zdroje/)
- [Qwen3.8 Flash Next — model card](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)
