package ru.oleg.fixes.mixin;

import com.lightning.northstar.contraption.rocket.RocketContraptionEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import ru.oleg.fixes.RocketRejoin;

/** Ракета, из которой посреди полёта вышли все игроки, ждёт их на месте. */
@Mixin(value = RocketContraptionEntity.class, remap = false)
public class RocketFreezeMixin {
    @Inject(method = "tickContraption", at = @At("HEAD"), cancellable = true)
    private void mcpack$wait(CallbackInfo ci) {
        if (RocketRejoin.frozen((RocketContraptionEntity) (Object) this)) ci.cancel();
    }
}
