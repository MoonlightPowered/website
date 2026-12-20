---
title: Configuration
description: Selenium's configuration files.
since: '26.3'
navigation:
  icon: i-lucide-settings
---

Selenium adds its own configuration files to the ones Paper uses:

- `selenium-global.yml` holds the settings that apply to the whole server, see [Global configuration](/docs/selenium/admin/reference/configuration/global-configuration). It defines, among other things, the combat profile entities spawn with and the fallback combat profile used when the source of an effect is not an entity.
- `selenium-world.yml` holds settings per world, see [World configuration](/docs/selenium/admin/reference/configuration/world-configuration).
- The `combat` folder holds one file per combat profile, see [Combat profiles](/docs/selenium/admin/reference/configuration/combat-profiles). A combat profile defines how combat behaves for the entities that use it: knockback, projectiles, ender pearls, exhaustion and more.

The default and the fallback combat profile can be read by plugins, see [Combat profiles](/docs/selenium/dev/api/combat-profiles#reading-and-assigning-profiles).

## File locations

Everything is in the same `config` folder Paper keeps its own configuration in, except for the files of single worlds:

| File | Location | Applies to |
|---|---|---|
| `selenium-global.yml` | `config` | The whole server. |
| `selenium-world-defaults.yml` | `config` | All worlds. |
| `selenium-world.yml` | The folder of each world | That world only. It may start empty and holds settings that override the ones in `selenium-world-defaults.yml`. |
| `combat/<type>/<name>.yml` | `config` | The combat profile `selenium:<name>`. |

Selenium writes the global file, the world defaults file and the `combat` folders when the server starts, with a comment on every option.

## Reloading

`/selenium reload` reads all of them again: the global configuration, the configuration of every world and every combat profile file. See [Commands](/docs/selenium/admin/reference/commands#selenium-reload).
