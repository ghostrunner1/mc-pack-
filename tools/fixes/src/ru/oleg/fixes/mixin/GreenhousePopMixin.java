package ru.oleg.fixes.mixin;

import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;
import ru.oleg.fixes.GreenhousePick;

/** Пока NeoForge собирает дроп для BlockDropsEvent, не вмешиваемся: там множитель добавит сам мод теплицы. */
@Mixin(Block.class)
public abstract class GreenhousePopMixin {
    @Shadow
    private static List<ItemEntity> capturedDrops;

    @ModifyVariable(method = "popResource(Lnet/minecraft/world/level/Level;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/item/ItemStack;)V", at = @At("HEAD"), argsOnly = true)
    private static ItemStack mcpack$popYield(ItemStack stack) {
        return capturedDrops == null ? GreenhousePick.apply(stack) : stack;
    }

    @ModifyVariable(method = "popResourceFromFace", at = @At("HEAD"), argsOnly = true)
    private static ItemStack mcpack$popFaceYield(ItemStack stack) {
        return capturedDrops == null ? GreenhousePick.apply(stack) : stack;
    }
}
