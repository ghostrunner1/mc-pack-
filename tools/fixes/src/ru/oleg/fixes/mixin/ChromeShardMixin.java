package ru.oleg.fixes.mixin;

import net.minecraft.ChatFormatting;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import ru.oleg.fixes.ChromeGate;

/** Чипы Chromeware вставляются в шею без хирургического кресла, поэтому закрываются отдельно. */
@Pseudo
@Mixin(targets = "com.chromeware.skills.Slotting", remap = false)
public class ChromeShardMixin {
    @Inject(method = "begin(Lnet/minecraft/server/level/ServerPlayer;Lnet/minecraft/server/level/ServerPlayer;Lnet/minecraft/world/item/ItemStack;)V", at = @At("HEAD"), cancellable = true, remap = false)
    private static void mcpack$gate(ServerPlayer from, ServerPlayer to, ItemStack stack, CallbackInfo ci) {
        if (ChromeGate.isOpen() || from.isCreative()) return;
        from.displayClientMessage(Component.literal("Ставить хром рано: сначала победите Генерала разбойников.").withStyle(ChatFormatting.GOLD), true);
        ci.cancel();
    }
}
