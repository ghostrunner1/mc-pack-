package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.ModifyReturnValue;
import net.minecraft.world.entity.MobCategory;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;

/** Vampirism держит до 30 вампиров возле игрока сверх обычных монстров. Урезано до 10 по просьбе Олега. */
@Mixin(MobCategory.class)
public abstract class VampireCapMixin {
    private static final int VAMPIRE_CAP = 10;

    @ModifyReturnValue(method = "getMaxInstancesPerChunk", at = @At("RETURN"))
    private int mcpack$fewerVampires(int max) {
        return "vampirism:vampire".equals(((MobCategory) (Object) this).getName()) ? Math.min(max, VAMPIRE_CAP) : max;
    }
}
