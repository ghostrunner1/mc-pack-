package ru.oleg.fixes.mixin;

import dev.engine_room.flywheel.backend.gl.GlFence;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyArg;

/**
 * Flywheel 1.0.6: под ответ видеокарты выделяется 0 элементов вместо одного (ncalloc(4, 0, 4)), и 4 байта ложатся
 * за границу буфера, портя чужую память. На маке с GLA (indirect-режим) игра из-за этого падала в случайных местах.
 * Если авторы починят вызов, миксин ничего не изменит (require = 0, чтобы не ронять игру на новой версии).
 */
@Mixin(value = GlFence.class, remap = false)
public class FlywheelFenceMixin {
    @ModifyArg(method = "isSignaled", at = @At(value = "INVOKE", target = "Lorg/lwjgl/system/MemoryStack;ncalloc(III)J"), index = 1, require = 0)
    private int mcpack$oneInt(int num) {
        return Math.max(num, 1);
    }
}
