---
title: Configuration
description: Selenium's configuration files.
since: '26.3'
navigation:
  icon: i-lucide-settings
---

Selenium adds its own configuration files to the ones Paper uses:

- `selenium-global.yml` holds the settings that apply to the whole server, see [Global configuration](/docs/selenium/admin/reference/configuration/global-configuration). It defines, among other things, the fallback combat profile used when the source of an effect is not an entity.
- `selenium-world.yml` holds settings per world, see [World configuration](/docs/selenium/admin/reference/configuration/world-configuration). It defines, among other things, the combat profile entities spawn with in a world.

Both settings can be read by plugins, see [Combat profiles](/docs/selenium/dev/api/combat-profiles#reading-and-assigning-profiles).

## File locations

The global file is `selenium-global.yml` in the same `config` folder Paper keeps its own configuration in. The world settings come in two layers:

- `selenium-world-defaults.yml`, also in the `config` folder, applies to all worlds.
- `selenium-world.yml`, in the folder of each world, may start empty and holds settings that override the ones in `selenium-world-defaults.yml` for that world only.

Selenium writes the global and the world defaults file, with a comment on every option, when the server starts. `/selenium reload` reads all of them again.
