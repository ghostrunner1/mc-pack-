package ru.oleg.fixes;

import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.item.Equipable;
import net.minecraft.world.item.Item;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.player.PlayerInteractEvent;

@EventBusSubscriber(modid = "mcpack_fixes")
public final class Hats {
    public static final TagKey<Item> TAG = TagKey.create(Registries.ITEM, ResourceLocation.fromNamespaceAndPath("mcpack", "hats"));
    private static final Equipable HEAD = () -> EquipmentSlot.HEAD;

    @SubscribeEvent
    public static void onUse(PlayerInteractEvent.RightClickItem event) {
        var stack = event.getItemStack();
        if (!stack.is(TAG)) return;
        var player = event.getEntity();
        var result = HEAD.swapWithEquipmentSlot(stack.getItem(), event.getLevel(), player, event.getHand());
        if (result.getResult().consumesAction()) player.setItemInHand(event.getHand(), result.getObject());
        event.setCancellationResult(result.getResult());
        event.setCanceled(true);
    }
}
