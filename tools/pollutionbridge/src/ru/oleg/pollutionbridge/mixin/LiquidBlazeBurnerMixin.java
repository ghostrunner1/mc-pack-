package ru.oleg.pollutionbridge.mixin;

import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.neoforged.neoforge.fluids.FluidStack;
import net.neoforged.neoforge.fluids.capability.IFluidHandler;
import net.neoforged.neoforge.fluids.capability.templates.FluidTank;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import ru.oleg.pollutionbridge.PollutionBridge;

@Pseudo
@Mixin(targets = "com.mrh0.createaddition.blocks.liquid_blaze_burner.LiquidBlazeBurnerBlockEntity", remap = false)
public abstract class LiquidBlazeBurnerMixin {
    @Redirect(method = "burningTick()V", at = @At(value = "INVOKE", target = "Lnet/neoforged/neoforge/fluids/capability/templates/FluidTank;drain(ILnet/neoforged/neoforge/fluids/capability/IFluidHandler$FluidAction;)Lnet/neoforged/neoforge/fluids/FluidStack;"), require = 0)
    private FluidStack pollutionbridge$drain(FluidTank tank, int amount, IFluidHandler.FluidAction action) {
        FluidStack drained = tank.drain(amount, action);
        if (action == IFluidHandler.FluidAction.EXECUTE) {
            PollutionBridge.fluid("c&a liquid blaze burner", drained, (BlockEntity) (Object) this);
        }
        return drained;
    }

    @Inject(method = "tryUpdateFuel(Lnet/minecraft/world/item/ItemStack;ZZ)Z", at = @At("RETURN"), require = 0)
    private void pollutionbridge$fuel(ItemStack stack, boolean forceOverflow, boolean simulate, CallbackInfoReturnable<Boolean> cir) {
        if (simulate || !Boolean.TRUE.equals(cir.getReturnValue())) return;
        PollutionBridge.item("c&a liquid blaze burner (item)", stack, 1, (BlockEntity) (Object) this);
    }
}
