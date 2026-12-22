package ru.oleg.fixes.mixin;

import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import ru.oleg.fixes.Hats;

@Mixin(LivingEntity.class)
public abstract class HatSlotMixin {
    @Inject(method = "getEquipmentSlotForItem", at = @At("HEAD"), cancellable = true)
    private void mcpack$hats(ItemStack stack, CallbackInfoReturnable<EquipmentSlot> cir) {
        if (stack.is(Hats.TAG)) cir.setReturnValue(EquipmentSlot.HEAD);
    }
}
