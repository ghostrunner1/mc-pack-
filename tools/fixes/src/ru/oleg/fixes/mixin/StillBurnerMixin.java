package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import com.llamalad7.mixinextras.sugar.Local;
import com.simibubi.create.content.processing.burner.BlazeBurnerBlock;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;

/**
 * Самогонный аппарат Alconautics искал под баком ровно create:blaze_burner. Горелка с трубочкой из
 * Crafts & Additions — другой блок с тем же свойством нагрева, поэтому она не грела.
 */
@Pseudo
@Mixin(targets = "dev.alconautics.HeadBE", remap = false)
public abstract class StillBurnerMixin {
    @ModifyExpressionValue(method = "readStructure",
        at = @At(value = "INVOKE", target = "Lnet/minecraft/world/level/block/state/BlockState;is(Lnet/minecraft/world/level/block/Block;)Z", ordinal = 0))
    private boolean mcpack$anyBlazeBurner(boolean original, @Local BlockState state) {
        return original || state.hasProperty(BlazeBurnerBlock.HEAT_LEVEL);
    }
}
