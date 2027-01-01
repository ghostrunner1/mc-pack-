package ru.oleg.fixes;

import com.simibubi.create.api.registry.CreateRegistries;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.ModList;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.registries.DeferredRegister;
import net.neoforged.neoforge.registries.NeoForgeRegistries;

@Mod("mcpack_fixes")
public final class Fixes {
    public Fixes(IEventBus bus) {
        var modifiers = DeferredRegister.create(NeoForgeRegistries.Keys.GLOBAL_LOOT_MODIFIER_SERIALIZERS, "mcpack_fixes");
        modifiers.register("epoch_chests", () -> EpochChests.CODEC);
        modifiers.register(bus);
        var armPoints = DeferredRegister.create(CreateRegistries.ARM_INTERACTION_POINT_TYPE, "mcpack_fixes");
        armPoints.register("solid_burner", SolidBurnerArm::new);
        armPoints.register(bus);
        if (ModList.get().isLoaded("northstar")) RocketRejoin.register(NeoForge.EVENT_BUS);
    }
}
