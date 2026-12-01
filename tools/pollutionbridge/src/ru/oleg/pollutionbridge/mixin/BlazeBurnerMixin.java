package ru.oleg.pollutionbridge.mixin;

import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import ru.oleg.pollutionbridge.PollutionBridge;

@Pseudo
@Mixin(targets = "com.simibubi.create.content.processing.burner.BlazeBurnerBlockEntity", remap = false)
public abstract class BlazeBurnerMixin {
    @Inject(method = "tryUpdateFuel(Lnet/minecraft/world/item/ItemStack;ZZ)Z", at = @At("RETURN"), require = 0)
    private void pollutionbridge$fuel(ItemStack stack, boolean forceOverflow, boolean simulate, CallbackInfoReturnable<Boolean> cir) {
        if (simulate || !Boolean.TRUE.equals(cir.getReturnValue())) return;
        PollutionBridge.item("create blaze burner", stack, 1, (BlockEntity) (Object) this);
    }
}
