package ru.oleg.stafffix.mixin;

import dev.simulated_team.simulated.content.physics_staff.PhysicsStaffItem;
import dev.simulated_team.simulated.network.packets.physics_staff.PhysicsStaffActionPacket;
import foundry.veil.api.network.handler.PacketContext;
import net.minecraft.world.entity.player.Player;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(PhysicsStaffActionPacket.class)
public abstract class PhysicsStaffActionPacketMixin {
    @Inject(method = "validateWorthyness", at = @At("HEAD"), cancellable = true)
    private static void mcpack$anyStaffWithoutKick(PacketContext context, Player player, CallbackInfoReturnable<Boolean> cir) {
        cir.setReturnValue(PhysicsStaffItem.isHolding(player));
    }
}
