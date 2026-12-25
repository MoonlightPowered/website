---
title: Introduction
description: Selenium is a Paper and Pufferfish fork that restores legacy 1.8 combat in modern Minecraft versions.
since: '26.3'
navigation:
  icon: i-lucide-house
---

Selenium is a fork of [Paper](https://github.com/PaperMC/Paper) and [Pufferfish](https://github.com/pufferfish-gg/Pufferfish) that restores legacy 1.8 combat in modern versions of Minecraft.

It only changes the server: knockback, projectiles, ender pearls, exhaustion and the other mechanics that make up 1.8 combat are restored on the server side, while the server keeps running the latest version of the game. Combat is defined by [combat profiles](/docs/selenium/admin/reference/configuration/combat-profiles), so it can be tuned per server or even per player.

## Goals

1. Restore all the server-side changes needed for players to experience 1.8 combat in modern versions.
2. Support the latest version of Minecraft.
3. Provide the combat features common to legacy 1.8 forks: configurable knockback, an API for knockback behavior and custom ender pearl behavior.

## Non-goals

1. Selenium does not use server-side tricks to re-create 1.8 combat on modern clients. For example, players do not get the inflated hitboxes of 1.8.
2. Selenium does not support older server versions, and does not add support for older clients by itself. Joining with an older client requires plugins like ViaBackwards.
3. Selenium does not provide optimizations or features from other forks, and does not restore anything unrelated to combat, like legacy world generation.

## Use cases

Selenium is aimed at game modes that need an accurate replica of 1.8 combat, such as Practice, Survival Games and HCF.

It is also useful for game modes that do not need that level of fidelity, such as Bedwars, Skywars, Factions and other fast-paced combat minigames, including new ones built on modern features.

## Sections

::card-group
  :::card
  ---
  title: Administration
  icon: i-lucide-server
  to: /docs/selenium/admin/getting-started/installation
  ---
  Install Selenium, migrate an existing server, configure it and tune combat profiles with files or commands.
  :::

  :::card
  ---
  title: Design
  icon: i-lucide-compass
  to: /docs/selenium/design/overview
  ---
  What the server-only design means for players, and the choices made for content that did not exist in 1.8.
  :::

  :::card
  ---
  title: Development
  icon: i-lucide-code-xml
  to: /docs/selenium/dev/getting-started/project-setup
  ---
  Add the Selenium API to a plugin and use combat profiles, knockback, projectile, ender pearl and exhaustion behavior.
  :::
::
