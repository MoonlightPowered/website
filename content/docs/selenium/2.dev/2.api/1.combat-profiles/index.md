---
title: Combat profiles
description: Define, register and assign the combat behavior of living entities.
since: '26.3'
navigation:
  icon: i-lucide-swords
---

::warning
The Selenium API is unstable while Selenium is in alpha. The types and methods on this page may change between builds.
::

A [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile) defines the combat behavior of a [LivingEntity](jd:selenium:org.bukkit.entity.LivingEntity): how the entity behaves during combat, how it inflicts knockback to other entities, how its projectiles behave when launched, how its ender pearls behave on impact and how much exhaustion its actions cause.

Every profile is identified by a unique [Key](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()) and has a [display name](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#displayName()) used for UI elements. Profiles registered by plugins are registered once, while the server bootstraps, and are immutable. Server owners can also create profiles as [configuration files](/docs/selenium/admin/reference/configuration/combat-profiles), which Selenium registers under the `selenium` namespace and can reload while the server runs.

## Built-in profiles

Selenium always registers three profiles. Their keys are constants of [CombatProfileKeys](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys):

| Constant | Key | Behavior |
|---|---|---|
| [LEGACY](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys#LEGACY) | `minecraft:legacy` | 1.8 combat. |
| [MODERN](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys#MODERN) | `minecraft:modern` | Combat of the current version of the game. |
| [DETAILED](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys#DETAILED) | `minecraft:detailed` | 1.8 combat with extra knockback multipliers while the victim is on the ground and while the attacker is sprinting. |

## Profile properties

A profile groups four sub-profiles and a set of single values. Each row is a method of [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile). The key is given when the profile is created; every other row can be set on the [builder](#the-builder).

| Method | Type | Meaning |
|---|---|---|
| [key()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#key()) | `Key` | Unique key that identifies the profile. |
| [displayName()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#displayName()) | `Component` | Display name, used for UI elements. |
| [knockback()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#knockback()) | `KnockbackProfile<?>` | Knockback behavior, see [Knockback](/docs/selenium/dev/api/combat-profiles/knockback). |
| [projectile()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#projectile()) | `ProjectileProfile` | Projectile behavior, see [Projectiles](/docs/selenium/dev/api/combat-profiles/projectiles). |
| [pearl()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#pearl()) | `PearlProfile` | Ender pearl behavior, see [Ender pearls](/docs/selenium/dev/api/combat-profiles/pearls). |
| [exhaustion()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#exhaustion()) | `ExhaustionProfile` | Exhaustion caused by actions, see [Exhaustion](/docs/selenium/dev/api/combat-profiles/exhaustion). |
| [allowsAttributeSwapping()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#allowsAttributeSwapping()) | `boolean` | Whether the owner can swap attributes between items: hitting right after switching items uses the attributes of the previous item (MC-28289). |
| [hasSaturationBoost()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#hasSaturationBoost()) | `boolean` | Whether the owner regenerates health faster while their hunger bar is full and they have saturation. |
| [allowsSprintCriticalHits()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#allowsSprintCriticalHits()) | `boolean` | Whether the owner can land critical hits while sprinting. |
| [playsAttackSounds()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#playsAttackSounds()) | `boolean` | Whether attacks play the sweep, crit, strong and weak attack sounds. |
| [allowsOffhand()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#allowsOffhand()) | `boolean` | Whether the owner can use their offhand. |
| [ignoresZeroDamageHits()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#ignoresZeroDamageHits()) | `boolean` | Whether hits that deal no damage are ignored completely, without hurt animation or knockback. |
| [jumpResetsVerticalVelocity()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#jumpResetsVerticalVelocity()) | `boolean` | Whether jumping sets the vertical velocity to the jump velocity, even if it was higher before. When disabled, jumping right after being knocked back keeps the higher velocity. |
| [ascentResetsFallDistance()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#ascentResetsFallDistance()) | `boolean` | Whether moving upwards resets the fall distance. When disabled, fall damage counts from the highest point reached, even after being lifted back up mid-fall. |
| [negligibleMovementThreshold()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#negligibleMovementThreshold()) | `double` | Velocity per axis below which movement is considered negligible and is reset to 0. |
| [regenerationExhaustion()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#regenerationExhaustion()) | `float` | Exhaustion caused by naturally regenerating health. |
| [criticalDamageMultiplier()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#criticalDamageMultiplier()) | `float` | Damage multiplier applied when landing a critical hit. |
| [invulnerabilityTicks()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#invulnerabilityTicks()) | `int` | Ticks during which an entity cannot be damaged again after being hit. |
| [maxFireTicksPerContact()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile#maxFireTicksPerContact()) | `int` | Maximum number of fire ticks added when in contact with fire. The number added is random, between 1 and this value. |


## Registering a profile

Profiles are registered through the [CombatProfiles](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles) registrar, in a handler for the [LifecycleEvents.COMBAT_PROFILES](jd:selenium:io.papermc.paper.plugin.lifecycle.event.types.LifecycleEvents#COMBAT_PROFILES) lifecycle event. That handler can only be registered in [PluginBootstrap#bootstrap(BootstrapContext)](jd:selenium:io.papermc.paper.plugin.bootstrap.PluginBootstrap#bootstrap(io.papermc.paper.plugin.bootstrap.BootstrapContext)), so registering profiles needs a [Paper plugin](https://docs.papermc.io/paper/dev/getting-started/paper-plugins/) with a bootstrapper.

The event is called while the server bootstraps, before any configuration is read, so profiles registered through it can be referenced from Selenium's configuration files and commands.

```java [YourPluginBootstrap.java]
package com.example.yourplugin;

import com.moonlightpowered.selenium.combat.CombatProfileKeys;
import io.papermc.paper.plugin.bootstrap.BootstrapContext;
import io.papermc.paper.plugin.bootstrap.PluginBootstrap;
import io.papermc.paper.plugin.lifecycle.event.types.LifecycleEvents;
import net.kyori.adventure.key.Key;
import net.kyori.adventure.text.Component;

public class YourPluginBootstrap implements PluginBootstrap {

    @Override
    public void bootstrap(BootstrapContext context) {
        context.getLifecycleManager().registerEventHandler(LifecycleEvents.COMBAT_PROFILES, event -> {
            event.registrar().register(Key.key("yourplugin", "practice"), builder -> builder
                .copyOf(CombatProfileKeys.DETAILED)
                .displayName(Component.text("Practice"))
                .allowsOffhand(false)
                .playsAttackSounds(false));
        });
    }
}
```

The registrar offers three methods:

- [builder(Key)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles#builder(net.kyori.adventure.key.Key)) creates a [CombatProfile.Builder](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder) for a new profile;
- [register(CombatProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles#register(com.moonlightpowered.selenium.combat.CombatProfile)) registers a profile under its `key()`;
- [register(Key, Consumer)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles#register(net.kyori.adventure.key.Key,java.util.function.Consumer)) creates a builder, passes it to the consumer, builds the profile and registers it, as in the example.

::caution
Keys under the `minecraft` and `selenium` namespaces are reserved: `minecraft` for the built-in profiles and `selenium` for the profiles server owners create as configuration files. `builder` and `register` throw an `IllegalArgumentException` for a key in either namespace.
::

### The builder

A builder starts with the values of [CombatProfileKeys.LEGACY](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfileKeys#LEGACY), so only what differs has to be set. [copyOf(Key)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#copyOf(net.kyori.adventure.key.Key)) copies every value of an already registered profile and throws an `IllegalArgumentException` if no profile is registered under the key. While the event runs only the built-in profiles are registered: the profiles of plugins are added once the event is over, and configured profiles are loaded later, so neither can be copied.

Every property in the [table above](#profile-properties) from `allowsAttributeSwapping()` to `maxFireTicksPerContact()`, and `displayName()`, has a builder setter of the same name that takes the same type. The key has no setter: it is the one passed to `builder(Key)` or `register(Key, Consumer)`. The sub-profiles are set with:

| Method | Effect |
|---|---|
| [knockback(KnockbackFormula, Consumer)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#knockback(com.moonlightpowered.selenium.combat.knockback.KnockbackFormula,java.util.function.Consumer)) | Sets the knockback profile, built around the given formula. The attributes the knockback builder accepts are the ones the formula declares. See [Knockback](/docs/selenium/dev/api/combat-profiles/knockback#registering-a-formula). |
| [knockback(KnockbackProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#knockback(com.moonlightpowered.selenium.combat.knockback.KnockbackProfile)) | Sets an already built knockback profile. |
| [projectile(ProjectileType, ProjectileAttributes)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#projectile(com.moonlightpowered.selenium.combat.projectile.ProjectileType,com.moonlightpowered.selenium.combat.projectile.ProjectileAttributes)) | Sets the attributes of a single projectile type. See [Projectiles](/docs/selenium/dev/api/combat-profiles/projectiles). |
| [inheritShooterVelocity(boolean)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#inheritShooterVelocity(boolean)) | Sets whether projectiles add the shooter's velocity to their own. |
| [projectile(ProjectileProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#projectile(com.moonlightpowered.selenium.combat.projectile.ProjectileProfile)) | Sets an already built projectile profile. |
| [pearl(Consumer)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#pearl(java.util.function.Consumer)) | Configures the pearl profile, starting from the current values. See [Ender pearls](/docs/selenium/dev/api/combat-profiles/pearls). |
| [pearl(PearlProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#pearl(com.moonlightpowered.selenium.combat.pearl.PearlProfile)) | Sets an already built pearl profile. |
| [exhaustion(Consumer)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#exhaustion(java.util.function.Consumer)) | Configures the exhaustion profile, starting from the current values. See [Exhaustion](/docs/selenium/dev/api/combat-profiles/exhaustion). |
| [exhaustion(ExhaustionProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#exhaustion(com.moonlightpowered.selenium.combat.exhaustion.ExhaustionProfile)) | Sets an already built exhaustion profile. |

[build()](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile$Builder#build()) returns a new immutable profile. Builders are obtained from the [CombatProfiles](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles) registrar.

### Changing values at runtime

Because profiles are immutable, a plugin that needs to change values at runtime, for example after reloading its own configuration, implements [CombatProfile](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfile) itself and delegates to a snapshot it can replace. It registers that implementation with [register(CombatProfile)](jd:selenium:com.moonlightpowered.selenium.combat.CombatProfiles#register(com.moonlightpowered.selenium.combat.CombatProfile)). The plugin manages its own configuration.

```java [ReloadableCombatProfile.java]
package com.example.yourplugin;

import com.moonlightpowered.selenium.combat.CombatProfile;
import com.moonlightpowered.selenium.combat.exhaustion.ExhaustionProfile;
import com.moonlightpowered.selenium.combat.knockback.KnockbackProfile;
import com.moonlightpowered.selenium.combat.pearl.PearlProfile;
import com.moonlightpowered.selenium.combat.projectile.ProjectileProfile;
import net.kyori.adventure.key.Key;
import net.kyori.adventure.text.Component;

public final class ReloadableCombatProfile implements CombatProfile {

    private final Key key;
    private volatile CombatProfile snapshot;

    public ReloadableCombatProfile(Key key, CombatProfile initial) {
        this.key = key;
        this.snapshot = initial;
    }

    /** Swaps in new values, for example after the plugin reloads its configuration. */
    public void replace(CombatProfile snapshot) {
        this.snapshot = snapshot;
    }

    // The key stays fixed; every other value comes from the current snapshot.
    @Override public Key key() { return this.key; }
    @Override public Component displayName() { return this.snapshot.displayName(); }
    @Override public KnockbackProfile<?> knockback() { return this.snapshot.knockback(); }
    @Override public ProjectileProfile projectile() { return this.snapshot.projectile(); }
    @Override public PearlProfile pearl() { return this.snapshot.pearl(); }
    @Override public ExhaustionProfile exhaustion() { return this.snapshot.exhaustion(); }
    @Override public boolean allowsAttributeSwapping() { return this.snapshot.allowsAttributeSwapping(); }
    @Override public boolean hasSaturationBoost() { return this.snapshot.hasSaturationBoost(); }
    @Override public boolean allowsSprintCriticalHits() { return this.snapshot.allowsSprintCriticalHits(); }
    @Override public boolean playsAttackSounds() { return this.snapshot.playsAttackSounds(); }
    @Override public boolean allowsOffhand() { return this.snapshot.allowsOffhand(); }
    @Override public boolean ignoresZeroDamageHits() { return this.snapshot.ignoresZeroDamageHits(); }
    @Override public boolean jumpResetsVerticalVelocity() { return this.snapshot.jumpResetsVerticalVelocity(); }
    @Override public boolean ascentResetsFallDistance() { return this.snapshot.ascentResetsFallDistance(); }
    @Override public double negligibleMovementThreshold() { return this.snapshot.negligibleMovementThreshold(); }
    @Override public float regenerationExhaustion() { return this.snapshot.regenerationExhaustion(); }
    @Override public float criticalDamageMultiplier() { return this.snapshot.criticalDamageMultiplier(); }
    @Override public int invulnerabilityTicks() { return this.snapshot.invulnerabilityTicks(); }
    @Override public int maxFireTicksPerContact() { return this.snapshot.maxFireTicksPerContact(); }
}
```

The snapshot can be any `CombatProfile`, such as one built with the builder during bootstrap or the plugin's own implementation.

The invulnerability duration is stored on the entity when a profile is assigned. After replacing the snapshot with one that changes `invulnerabilityTicks()`, assign the profile again with `setCombatProfile(key)` to every entity that uses it, so the new value reaches them.

## Reading and assigning profiles

The [Server](jd:selenium:org.bukkit.Server) and [LivingEntity](jd:selenium:org.bukkit.entity.LivingEntity) interfaces have these additions:

| Method | Returns |
|---|---|
| [Server#getCombatProfile(Key)](jd:selenium:org.bukkit.Server#getCombatProfile(net.kyori.adventure.key.Key)) | The profile registered under the key, or `null` if there is none. |
| [Server#getCombatProfiles()](jd:selenium:org.bukkit.Server#getCombatProfiles()) | Every combat profile registered in the server, as an unmodifiable `Collection<CombatProfile>`. |
| [Server#getDefaultCombatProfile()](jd:selenium:org.bukkit.Server#getDefaultCombatProfile()) | The default profile defined in `selenium-global.yml`, which entities spawn with when no profile has been assigned to them yet. |
| [Server#getFallbackCombatProfile()](jd:selenium:org.bukkit.Server#getFallbackCombatProfile()) | The fallback profile defined in `selenium-global.yml`, used when the source of an effect isn't an entity. |
| [LivingEntity#getCombatProfile()](jd:selenium:org.bukkit.entity.LivingEntity#getCombatProfile()) | The entity's combat profile. |
| [LivingEntity#setCombatProfile(Key)](jd:selenium:org.bukkit.entity.LivingEntity#setCombatProfile(net.kyori.adventure.key.Key)) | Nothing. Assigns the profile registered under the key; throws an `IllegalArgumentException` if no profile is registered under it. |

::note
The default profile is global again: `World#getDefaultCombatProfile()` was removed, use `Server#getDefaultCombatProfile()`.
::

The profiles of the server include the three built-in ones, the ones registered by plugins and the ones [configured as files](/docs/selenium/admin/reference/configuration/combat-profiles), whose keys are under the `selenium` namespace. Configured profiles can be created and deleted while the server runs, so look a profile up when it is needed instead of keeping the instance.

The key of an entity's profile is saved with the entity. An entity that loads with the key of a profile that no longer exists gets the default profile. When a configured profile is deleted, the loaded entities that use it are moved to the default profile.

```java [PracticeCommand.java]
package com.example.yourplugin;

import com.moonlightpowered.selenium.combat.CombatProfile;
import net.kyori.adventure.key.Key;
import net.kyori.adventure.text.Component;
import org.bukkit.entity.Player;

public final class PracticeCommand {

    private static final Key PRACTICE = Key.key("yourplugin", "practice");

    public void apply(Player player) {
        CombatProfile profile = player.getServer().getCombatProfile(PRACTICE);
        if (profile == null) {
            player.sendMessage(Component.text("The practice profile is not registered."));
            return;
        }
        player.setCombatProfile(PRACTICE);
        player.sendMessage(Component.text("Combat profile: ").append(profile.displayName()));
    }
}
```

## Profile change event

[EntityCombatProfileChangeEvent](jd:selenium:com.moonlightpowered.selenium.event.entity.EntityCombatProfileChangeEvent) is an [EntityEvent](jd:selenium:org.bukkit.event.entity.EntityEvent) that can be cancelled. [getCombatProfileKey()](jd:selenium:com.moonlightpowered.selenium.event.entity.EntityCombatProfileChangeEvent#getCombatProfileKey()) returns the `Key` associated with the combat profile, and `getEntity()` returns the entity as an [Entity](jd:selenium:org.bukkit.entity.Entity).

::caution
The event is part of the API, but the current Selenium source does not call it yet: `setCombatProfile(Key)` and `/selenium profile assign` change the profile without it. A listener for it compiles and registers, and is not called.
::

```java [CombatProfileListener.java]
package com.example.yourplugin;

import com.moonlightpowered.selenium.event.entity.EntityCombatProfileChangeEvent;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.plugin.Plugin;

public final class CombatProfileListener implements Listener {

    private final Plugin plugin;

    public CombatProfileListener(Plugin plugin) {
        this.plugin = plugin;
    }

    @EventHandler
    public void onCombatProfileChange(EntityCombatProfileChangeEvent event) {
        this.plugin.getLogger().info(event.getEntity().getName() + ": " + event.getCombatProfileKey().asString());
    }
}
```
