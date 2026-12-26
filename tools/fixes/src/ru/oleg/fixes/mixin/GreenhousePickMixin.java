package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.wrapmethod.WrapMethod;
import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.ItemInteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import ru.oleg.fixes.GreenhousePick;

/** Урожай, собранный правой кнопкой (помидоры, ягоды, фрукты), получает бонус теплицы, как при ломании. Выпадение — GreenhousePopMixin. */
@Mixin(BlockBehaviour.BlockStateBase.class)
public abstract class GreenhousePickMixin {
    @Shadow
    protected abstract BlockState asState();

    @WrapMethod(method = "useWithoutItem")
    private InteractionResult mcpack$pickByHand(Level level, Player player, BlockHitResult hit, Operation<InteractionResult> original) {
        var previous = GreenhousePick.begin(level, hit.getBlockPos(), asState());
        try {
            return original.call(level, player, hit);
        } finally {
            GreenhousePick.end(previous);
        }
    }

    @WrapMethod(method = "useItemOn")
    private ItemInteractionResult mcpack$pickWithItem(ItemStack stack, Level level, Player player, InteractionHand hand, BlockHitResult hit, Operation<ItemInteractionResult> original) {
        var previous = GreenhousePick.begin(level, hit.getBlockPos(), asState());
        try {
            return original.call(stack, level, player, hand, hit);
        } finally {
            GreenhousePick.end(previous);
        }
    }
}
