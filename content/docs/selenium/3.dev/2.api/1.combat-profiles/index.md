---
title: Combat profiles
description: A guide to combat profiles and how to register and assign them.
since: '26.3'
navigation:
  icon: i-lucide-swords
---

::warning
**Experimental**
<br>
The combat profile API is currently experimental and may change between builds.
::

## What is a combat profile?

A `CombatProfile` defines how combat behaves for the living entities that use it. Besides a set of general rules, like whether the offhand can be used, it holds four sub-profiles:

- [Knockback](/docs/selenium/dev/api/combat-profiles/knockback), the knockback the entity inflicts;
- [Projectiles](/docs/selenium/dev/api/combat-profiles/projectiles), how its projectiles are launched and fly;
- [Ender pearls](/docs/selenium/dev/api/combat-profiles/pearls), how its ender pearls behave on impact;
- [Exhaustion](/docs/selenium/dev/api/combat-profiles/exhaustion), how much exhaustion its actions cause.

Every profile is identified by a `Key`. Selenium always registers the profiles in `CombatProfileKeys`: `minecraft:legacy`, `minecraft:modern` and `minecraft:detailed`. Server owners can add their own [as configuration files](/docs/selenium/admin/reference/configuration/combat-profiles), which are registered under the `selenium` namespace.

## Retrieving and assigning profiles

Profiles are retrieved from the `Server` and assigned to a `LivingEntity` by their key:

```java
final Key key = Key.key("yourplugin", "practice");

// Returns null if no profile is registered under the key.
final CombatProfile profile = player.getServer().getCombatProfile(key);
if (profile == null) {
    return;
}

// Assign the profile, it is saved with the entity.
player.setCombatProfile(key);

// Get the profile the entity currently uses.
final CombatProfile current = player.getCombatProfile();
```

::note
`EntityCombatProfileChangeEvent` is part of the API, but it is not called by the server yet.
::

## Registering profiles

Profiles are registered via the `COMBAT_PROFILES` lifecycle event. See the [Lifecycle Events](https://docs.papermc.io/paper/dev/lifecycle/) page of the Paper documentation for more information.

```java [ExamplePluginBootstrap.java]
public final class ExamplePluginBootstrap implements PluginBootstrap {

    @Override
    public void bootstrap(final BootstrapContext context) {
        context.getLifecycleManager().registerEventHandler(LifecycleEvents.COMBAT_PROFILES, event -> {
            event.registrar().register(
                // Plugins should use their own namespace, minecraft and selenium are reserved
                Key.key("yourplugin", "practice"),
                // The builder starts with the values of minecraft:legacy
                b -> b.displayName(Component.text("Practice"))
                    .allowsOffhand(false)
                    .playsAttackSounds(false)
                    .invulnerabilityTicks(20)
            );
        });
    }
}
```

::note
The handler can also be registered in your plugin's `onEnable` method. Profiles registered that way can't be referenced from Selenium's configuration files.
::

### Reloading profiles

The builder passed to `register` runs again every time the profile is reloaded, so it can read the values from your plugin's configuration:

```java
server.reloadCombatProfile(Key.key("yourplugin", "practice"));
```
