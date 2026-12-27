---
title: "Jak píšeme"
description: "Redakční pravidla LOCALinference: zdroj u každého čísla, vázání na referenční enginy a verze, žádné odhady, rozpory na světlo a čeština pro technicky zvídavé čtenáře."
last_verified: 2026-12-26
sidebar:
  order: 2
---

LOCALinference je nezávislý průvodce. Neprodáváme hardware, nemáme
affiláty a nedostáváme peníze za doporučení. Píšeme pro člověka, který
zvažuje konkrétní nákup nebo už stroj má a chce vědět, co na něm rozumně
provozovat.

## Pro koho píšeme

Pro **lidi a malé týmy**, které zajímá vlastní AI. Mají rozpočet na
zařízení a chtějí vědět, co od něj čekat. Nejsou to ML inženýři a nemají
čas číst všechny tabulky.

Proto každá stránka začíná lidsky: co to je, pro koho to je, co to stojí
a co od toho čekat. Technické detaily jsou níž — pro toho, kdo je chce.
Nikoho nepodceňujeme, ale nikoho nenutíme číst benchmarky, aby zjistil,
jestli se mu to vyplatí.

## Pravidla

1. **Zdroj u každého čísla.** Cena, rychlost, paměť i kontext mají odkaz
   a datum. Když zdroj chybí, je v textu `[DOPLNIT]` nebo mezera v registru.
2. **Neodhadujeme.** Vlastní odhad není číslo. Výjimka je výpočet
   z podložených vstupů, jasně označený jako `vypocet`.
3. **Rozpory nezakrýváme.** Když se zdroje rozcházejí, ukážeme rozpětí
   a vysvětlíme, čím to je.
4. **Rozlišujeme typ údaje.** `naměřeno` znamená naměřeno zdrojem, ne
   námi. `vypocet` je výpočet z podložených vstupů. `vlastni` nepoužíváme
   a neplánujeme — vlastní měření neprovádíme.
5. **Tři referenční enginy, jedno zařízení = jeden engine.** Basalt pro
   NVIDIA, Gufo pro AMD gfx1151, oMLX pro Apple Silicon. Čísla jsou
   vázaná na verzi enginu, modelu a balík; srovnáváme jen v rámci
   platformy nebo jako „doporučenou sestavu platformy“. Staré enginy
   (Ollama, LM Studio, vLLM, llama.cpp, SGLang, forky) zmiňujeme jen
   jako výklad „co to je / proč ne“, nikdy jako doporučení.
6. **Žádný marketing.** Žádné „revoluce“, „game-changer“ ani „unikátní
   řešení“. Píšeme, co zařízení zvládne a kde selže.
7. **Čeština pro technicky zvídavé.** Odborný pojem vysvětlíme jednou
   větou, ale nepřekládáme názvy produktů a technologií.
8. **Opravy jsou vidět.** Každá změna jde do changelogu a stránka má
   datum poslední kontroly.

## Co je na webu a co ne

- **Ano:** hotová zařízení, současné modely katalogu (sedm modelů: Qwen4-35B-A3B,
  Qwen3.8-27B, Gemma 4 26B A4B, Muse Glimmer 1.5 30B, Inkling 2 Mini,
  Mistral 5 Nano a Qwen3.8 Flash Next legacy; přehled na [katalogu modelů](/modely/)), rychlost,
  TTFT, prefill, kontext, ceny, zdroje.
- **Ne:** stavba PC, trénink modelů, historické modely jako doporučení,
  obecné AI novinky, návody na stavbu z komponent.

## Kdo za tím stojí

**ESHOpino s.r.o.**
Roháčova 145/14
130 00 Praha 3

IČO: 03223485 · DIČ: CZ03223485

LOCALinference je **informační web**, ne zákaznická podpora. Neprodáváme
hardware ani modely a nejsme spojeni s jejich výrobci. Podrobnosti v
[právních informacích](/o-webu/pravni/).

## Kudy dál

- [Metodika](/o-webu/metodika/) — jak čteme data.
- [Zdroje](/zdroje/zdroje/) — odkud čerpáme.
- [Co nevíme](/zdroje/co-nevime/) — kde jsou mezery.
- [Všechna měření](/zdroje/mereni/) — převzaté tabulky s konfigurací.
- [Srovnání zařízení](/zarizeni/srovnani/) — co je v katalogu.
- [Slovník](/slovnik/) — pojmy na jednom místě.
- [Témata](/temata/) — obsah podle úloh a zařízení.

## Zdroje

- [Metodika](/o-webu/metodika/)
- [Registr zdrojů](/zdroje/zdroje/)
