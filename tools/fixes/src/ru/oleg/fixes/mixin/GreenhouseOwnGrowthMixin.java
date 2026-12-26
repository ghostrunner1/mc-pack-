package ru.oleg.fixes.mixin;

import euphy.upo.create_cultivation.content.greenhouse.GreenhouseCropTracker;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/**
 * Create: Cultivation ускоряет CropBlock через его собственный randomTick, а помидоры, фасоль и кукуруза его переопределяют
 * и бонуса теплицы не получали. Для блоков из тега mcpack:greenhouse_own_growth повторяем тик столько раз, каков множитель роста
 * (так же мод поступает с растениями, которые не CropBlock). Список — kubejs/server_scripts/crop_seasons.js.
 */
@Mixin(BlockBehaviour.BlockStateBase.class)
public abstract class GreenhouseOwnGrowthMixin {
    @Unique
    private static final TagKey<Block> MCPACK$OWN_GROWTH = TagKey.create(Registries.BLOCK, ResourceLocation.fromNamespaceAndPath("mcpack", "greenhouse_own_growth"));
    @Unique
    private static final ThreadLocal<Boolean> MCPACK$BUSY = ThreadLocal.withInitial(() -> false);

    @Shadow
    protected abstract BlockState asState();

    @Inject(method = "randomTick", at = @At("HEAD"), cancellable = true)
    private void mcpack$greenhouseGrowth(ServerLevel level, BlockPos pos, RandomSource random, CallbackInfo ci) {
        var state = asState();
        if (MCPACK$BUSY.get() || !state.is(MCPACK$OWN_GROWTH)) return;
        var boost = GreenhouseCropTracker.get(level.dimension(), pos);
        if (boost == null) return;
        if (boost.stalled()) {
            ci.cancel();
            return;
        }
        float speed = Math.max(0f, boost.growthMultiplier());
        int ticks = (int) speed + (random.nextFloat() < speed - (int) speed ? 1 : 0);
        if (ticks == 1) return;
        ci.cancel();
        MCPACK$BUSY.set(true);
        try {
            var block = state.getBlock();
            for (int i = 0; i < ticks; i++) {
                var now = level.getBlockState(pos);
                if (now.getBlock() != block) break;
                now.randomTick(level, pos, random);
            }
        } finally {
            MCPACK$BUSY.set(false);
        }
    }
}
