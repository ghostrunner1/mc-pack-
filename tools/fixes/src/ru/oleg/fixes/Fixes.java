package ru.oleg.fixes;

import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.registries.DeferredRegister;
import net.neoforged.neoforge.registries.NeoForgeRegistries;

@Mod("mcpack_fixes")
public final class Fixes {
    public Fixes(IEventBus bus) {
        var modifiers = DeferredRegister.create(NeoForgeRegistries.Keys.GLOBAL_LOOT_MODIFIER_SERIALIZERS, "mcpack_fixes");
        modifiers.register("epoch_chests", () -> EpochChests.CODEC);
        modifiers.register(bus);
    }
}
