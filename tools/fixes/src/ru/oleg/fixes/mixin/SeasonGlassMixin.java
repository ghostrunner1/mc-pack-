package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.ModifyReturnValue;
import euphy.upo.create_cultivation.content.greenhouse.GreenhouseCropTracker;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.Level;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import sereneseasons.season.SeasonalCropGrowthHandler;

/**
 * Serene Seasons снимает зимний штраф под любым стеклом, и навес из стекла был выгоднее теплицы с контроллером.
 * Теперь внутри работающей теплицы Create: Cultivation штрафа нет никогда, а просто стекло спасает только от части:
 * не в сезон рост под ним — 1/3 обычного (под открытым небом 1/6).
 */
@Mixin(value = SeasonalCropGrowthHandler.class, remap = false)
public abstract class SeasonGlassMixin {
    private static final float GLASS_CHANCE = 0.2f;

    @ModifyReturnValue(method = "isGlassAboveBlock", at = @At("RETURN"))
    private static boolean mcpack$onlyRealGreenhouse(boolean glass, Level level, BlockPos pos) {
        var dimension = level.dimension();
        if (GreenhouseCropTracker.get(dimension, pos) != null || GreenhouseCropTracker.isProtected(dimension, pos)) return true;
        return glass && level.getRandom().nextFloat() < GLASS_CHANCE;
    }
}
