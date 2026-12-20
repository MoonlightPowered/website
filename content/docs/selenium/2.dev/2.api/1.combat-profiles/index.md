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

A [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile) defines how combat behaves for the living entities that use it. Besides a set of general rules, like whether the offhand can be used, it holds four sub-profiles:

- [Knockback](/docs/selenium/dev/api/combat-profiles/knockback), the knockback the entity inflicts;
- [Projectiles](/docs/selenium/dev/api/combat-profiles/projectiles), how its projectiles are launched and fly;
- [Ender pearls](/docs/selenium/dev/api/combat-profiles/pearls), how its ender pearls behave on impact;
- [Exhaustion](/docs/selenium/dev/api/combat-profiles/exhaustion), how much exhaustion its actions cause.

Every profile is identified by a [Key](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()). Selenium always registers the profiles in [CombatProfileKeys](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys): `minecraft:legacy`, `minecraft:modern` and `minecraft:detailed`. Server owners can add their own [as configuration files](/docs/selenium/admin/reference/configuration/combat-profiles), which are registered under the `selenium` namespace.

## Retrieving and assigning profiles

Profiles are retrieved from the [Server](jd:selenium:org.bukkit.Server) and assigned to a [LivingEntity](jd:selenium:org.bukkit.entity.LivingEntity) by their key:

```java
final Key key = Key.key("yourplugin", "practice");

// Returns null if no profile is registered under the key.
// Configured profiles can be deleted while the server runs,
// so look a profile up when you need it instead of keeping the instance.
final CombatProfile profile = player.getServer().getCombatProfile(key);
if (profile == null) {
    return;
}

// Throws an IllegalArgumentException if no profile is registered under the key.
// The profile of an entity is saved with it.
player.setCombatProfile(key);

// The profile the entity currently uses.
final CombatProfile current = player.getCombatProfile();

// The profile entities spawn with, as set in selenium-global.yml.
final CombatProfile defaultProfile = player.getServer().getDefaultCombatProfile();

// The profile used when the source of a hit is not an entity, like a dispenser.
final CombatProfile fallbackProfile = player.getServer().getFallbackCombatProfile();
```

::note
[EntityCombatProfileChangeEvent](jd:selenium:com.moonlightpowered.selenium.event.entity.EntityCombatProfileChangeEvent) is part of the API, but it is not called by the server yet.
::

## Registering profiles

::caution
Registering profiles needs to be done during the server's bootstrap phase. As such, this section is only applicable to [Paper plugins](https://docs.papermc.io/paper/dev/getting-started/paper-plugins/).
::

Profiles are registered via the [`COMBAT_PROFILES` lifecycle event](jd:selenium:io.papermc.paper.plugin.lifecycle.event.types.LifecycleEvents#COMBAT_PROFILES). See the [Lifecycle Events](https://docs.papermc.io/paper/dev/lifecycle/) page of the Paper documentation for more information.

```java [ExamplePluginBootstrap.java]
public final class ExamplePluginBootstrap implements PluginBootstrap {

    @Override
    public void bootstrap(final BootstrapContext context) {
        context.getLifecycleManager().registerEventHandler(LifecycleEvents.COMBAT_PROFILES, event -> {
            event.registrar().register(
                // The key of the profile
                // Plugins should use their own namespace, minecraft and selenium are reserved
                Key.key("yourplugin", "practice"),
                // A builder starts with the values of minecraft:legacy
                b -> b.copyOf(CombatProfileKeys.DETAILED) // Start from another built-in profile instead
                    .displayName(Component.text("Practice"))
                    .allowsOffhand(false)
                    .playsAttackSounds(false)
                    .invulnerabilityTicks(20)
            );
        });
    }
}
```

The [builder](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder) has a setter for every value of the profile. The sub-profiles are explained on their own pages.

Profiles registered by plugins are immutable. If you need to change values while the server runs, you can implement [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile) yourself and register the instance with [`register(CombatProfile)`](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles#register(com.moonlightpowered.selenium.combat.CombatProfile)) instead.
