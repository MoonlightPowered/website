---
title: Introduction
description: Selenium is a Paper and Pufferfish fork that restores legacy 1.8 combat in modern Minecraft versions.
since: '26.3'
navigation:
  icon: i-lucide-house
---

Selenium is a [Paper](https://github.com/PaperMC/Paper)/[Pufferfish](https://github.com/pufferfish-gg/Pufferfish) fork that restores legacy 1.8 combat in modern versions of Minecraft. The server runs the latest version of the game; players can join with a 1.8 client or with the latest client.

::warning
Selenium is in its early stages and is not recommended for production use. It does not yet match 1.8 combat behavior 1:1.
::

## Design

Minecraft is moving towards being fully data-driven and is already very customizable. Anything that can be achieved through data components only has its default values changed to match legacy combat.

Anything that cannot be achieved with components gets its own dedicated patch, which tries to keep plugin compatibility whenever possible.

Selenium can be considered a pseudo-fork of [PandaSpigot](https://github.com/hpfxd/pandaspigot). It does not take patches from PandaSpigot directly, but uses its setup to access the 1.8 source code.

## Limitations

Legacy combat cannot be toggled off for the foreseeable future: every player on a server running Selenium experiences legacy combat, with no way to use modern combat.

Plugin compatibility is therefore limited where combat mechanics are concerned. Selenium changes expectations such as how often players can attack and how strong the default knockback is. Plugins that mimic legacy combat, such as OldCombatMechanics, are fundamentally incompatible with Selenium, because both do the same thing. See [Migration](/docs/selenium/admin/getting-started/migration) before moving an existing server.

## Goals

1. Restore all the server-side changes needed for players to experience 1.8 combat in modern versions. Players on 1.8 clients get 1:1 1.8 combat when the server runs ViaRewind.
2. Support the latest version of Minecraft on the server, and both 1.8 and the latest version on the client.
3. Provide the combat features common to legacy 1.8 forks: configurable knockback, an API for knockback behavior, and custom ender pearl behavior.

## Non-goals

1. Selenium does not use server-side tricks to re-create 1.8 combat on modern clients. For example, players on a modern client do not get the inflated hitboxes of 1.8.
2. Selenium does not support older server versions, or client versions between 1.8 and the latest (such as 1.16 or 1.19).
3. Selenium does not provide optimizations or features from other forks such as Purpur, Leaf or Canvas. It does not restore legacy world generation, biomes or any other feature unrelated to combat.

## Use cases

Selenium is aimed at game modes that need an exact replica of 1.8 combat, such as:

- Practice
- Survival Games
- HCF

It is also useful for game modes that do not need that level of fidelity, such as Bedwars, Skywars, Factions, Annihilation and other fast-paced combat minigames, including new ones built on modern features.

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
  title: Development
  icon: i-lucide-code-xml
  to: /docs/selenium/dev/getting-started/project-setup
  ---
  Add the Selenium API to a plugin and use combat profiles, knockback, projectile, ender pearl and exhaustion behavior.
  :::
::
