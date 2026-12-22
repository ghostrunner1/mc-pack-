package ru.oleg.fixes.mixin;

import dev.ithundxr.createnumismatics.Numismatics;
import dev.ithundxr.createnumismatics.content.backend.BankAccount;
import dev.ithundxr.createnumismatics.content.bank.CardItem;
import io.github.ildimas.createdelivery.util.NumismaticsBankAccess;
import java.util.UUID;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(NumismaticsBankAccess.class)
public abstract class NumismaticsBankAccessMixin {
    @Inject(method = "deduct", at = @At("HEAD"), cancellable = true)
    private static void mcpack$deductNumismatics11(ItemStack card, int amount, CallbackInfoReturnable<Boolean> cir) {
        UUID id = card.isEmpty() ? null : CardItem.get(card);
        BankAccount account = id == null ? null : Numismatics.BANK.getAccount(id);
        cir.setReturnValue(account != null && amount >= 0 && account.deduct(amount, false));
    }
}
