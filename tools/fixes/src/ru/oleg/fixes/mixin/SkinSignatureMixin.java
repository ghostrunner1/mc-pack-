package ru.oleg.fixes.mixin;

import com.mojang.authlib.SignatureState;
import com.mojang.authlib.minecraft.MinecraftProfileTextures;
import net.minecraft.client.resources.SkinManager;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyVariable;

/**
 * Пиратские лаунчеры отрезают игру от api.minecraftservices.com, поэтому у клиента нет ключа для проверки
 * подписи скинов, и все скины с сервера заменяются на стандартные. Подпись есть, но не проверилась — верим серверу.
 * Адрес картинки игра проверяет отдельно, это остаётся.
 */
@Mixin(SkinManager.class)
public class SkinSignatureMixin {
    @ModifyVariable(method = "registerTextures", at = @At("HEAD"), argsOnly = true)
    private MinecraftProfileTextures mcpack$trustServer(MinecraftProfileTextures t) {
        return t.signatureState() == SignatureState.INVALID
            ? new MinecraftProfileTextures(t.skin(), t.cape(), t.elytra(), SignatureState.SIGNED) : t;
    }
}
