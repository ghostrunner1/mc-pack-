package ru.oleg.fixes.mixin;

import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.IllagerModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.core.Direction;
import org.joml.Quaternionf;
import org.joml.Vector3f;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/** Fresh Animations вращает ногу иллагера вокруг ступни (y ≈ 24), и киберноги Chromeware уходили под землю: возвращаем точку бедра. */
@Pseudo
@Mixin(targets = "com.chromeware.client.mob.MobHardware", remap = false)
public class ChromeLegMixin {
    @Unique
    private static final Map<ModelPart, ModelPart> mcpack$HIPS = new WeakHashMap<>();

    @Inject(method = "bone", at = @At("RETURN"), cancellable = true, remap = false)
    private static void mcpack$hip(EntityModel<?> model, @org.spongepowered.asm.mixin.injection.Coerce Enum<?> part, CallbackInfoReturnable<ModelPart> cir) {
        if (!(model instanceof IllagerModel) || !part.name().endsWith("_LEG")) return;
        ModelPart leg = cir.getReturnValue();
        if (leg.y < 18.0F) return;
        ModelPart hip = mcpack$HIPS.computeIfAbsent(leg, key -> new ModelPart(List.of(new ModelPart.Cube(0, 22, -2, 0, -2, 4, 12, 4, 0, 0, 0, false, 64, 64, EnumSet.allOf(Direction.class))), Map.of()));
        Vector3f up = new Quaternionf().rotationZYX(leg.zRot, leg.yRot, leg.xRot).transform(new Vector3f(0, -12, 0));
        hip.setPos(leg.x + up.x, leg.y + up.y, leg.z + up.z);
        hip.setRotation(leg.xRot, leg.yRot, leg.zRot);
        hip.visible = leg.visible;
        cir.setReturnValue(hip);
    }
}
