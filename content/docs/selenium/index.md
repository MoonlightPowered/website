---
title: Introduction
description: Selenium is a Paper and Pufferfish fork that restores legacy 1.8 combat in modern Minecraft versions.
since: '26.3'
navigation:
  icon: i-lucide-house
---

Selenium is a [Paper](https://github.com/PaperMC/Paper)/[Pufferfish](https://github.com/pufferfish-gg/Pufferfish) fork that restores legacy 1.8 combat in modern versions of Minecraft. Servers run the latest release, while players on both 1.8 and the latest client get 1.8 combat.

::warning
Selenium is in its early stages and is not recommended for production use. It does not yet match 1.8 combat behavior 1:1.
::

## Design

Minecraft is becoming fully data-driven, so anything that data components can express only has its default values changed to match legacy combat. Everything else gets a dedicated patch that tries to keep plugin compatibility.

## Combat profiles

Combat behavior is described by [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile) objects, each identified by its [key](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()). Every [LivingEntity](jd:selenium:org.bukkit.entity.LivingEntity) has one assigned. The [Javadocs](/javadocs) list the full API.

## Use cases

Selenium targets game modes that need an exact replica of 1.8 combat, such as practice, survival games and HCF.
