---
title: Configuration
description: An overview of Selenium's configuration files.
since: '26.3'
navigation:
  icon: i-lucide-settings
---

::note
Selenium only adds the files below. Every other file is documented in the [Paper documentation](https://docs.papermc.io/paper/reference/configuration/).
::

- `config/`
  - [`selenium-global.yml`](/docs/selenium/admin/reference/configuration/global-configuration)
  - [`selenium-world-defaults.yml`](/docs/selenium/admin/reference/configuration/world-configuration)
  - `combat/<type>/<name>.yml` stores the [combat profile](/docs/selenium/admin/reference/configuration/combat-profiles) with the key `selenium:<name>`
- `world/dimensions/<namespace>/<key>/`
  - [`selenium-world.yml`](#per-world-configuration) stores [configuration values](/docs/selenium/admin/reference/configuration/world-configuration) that apply only to the world with the key `namespace:key`

## Per-world configuration

Per-world configuration works the same way as in Paper: everything stored within `selenium-world-defaults.yml` can be overridden per world, and all configuration not explicitly defined for a world is inherited from it.

To set a value for a specific world, edit `selenium-world.yml` within the world folder and only copy the exact value you want to change:

```yaml [world/dimensions/minecraft/the_nether/selenium-world.yml]
entities:
  can-items-float-in-lava: false
```

## Reloading

The [`/selenium reload`](/docs/selenium/admin/reference/commands#reload) command reloads all of these files.
