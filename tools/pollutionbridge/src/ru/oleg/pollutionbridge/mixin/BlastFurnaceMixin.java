package ru.oleg.pollutionbridge.mixin;

import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import ru.oleg.pollutionbridge.PollutionBridge;

@Pseudo
@Mixin(targets = "com.drmangotea.tfmg.content.machinery.metallurgy.blast_furnace.BlastFurnaceOutputBlockEntity", remap = false)
public abstract class BlastFurnaceMixin {
    // collectItems() eats thrown-in fuel, flux and ore; Pollution only emits for items it knows as fuel
    @Redirect(method = "collectItems()V", at = @At(value = "INVOKE", target = "Lnet/minecraft/world/item/ItemStack;shrink(I)V"), require = 0)
    private void pollutionbridge$shrink(ItemStack stack, int count) {
        PollutionBridge.item("tfmg blast furnace", stack, count, (BlockEntity) (Object) this);
        stack.shrink(count);
    }
}
