package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.llamalad7.mixinextras.injector.wrapoperation.WrapOperation;
import com.simibubi.create.content.kinetics.KineticNetwork;
import com.simibubi.create.content.kinetics.base.KineticBlockEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;

/**
 * Bits 'n' Tracks 3.1.0: гусеница, надетая на крутящееся колесо, при перегрузке рвёт сеть прямо во время её обхода,
 * сервер падает, а мир потом не грузится (github.com/Atmerek/bits-n-tracks-ce/issues/20).
 * Обходим снимок сети и пропускаем тех, кто уже вышел. С Bits 'n' Tracks 3.2 не нужен, но и не мешает.
 */
@Mixin(value = KineticNetwork.class, remap = false)
public class KineticNetworkMixin {
    @Shadow public Map<KineticBlockEntity, Float> members;

    @WrapOperation(method = "sync", at = @At(value = "INVOKE", target = "Ljava/util/Set;iterator()Ljava/util/Iterator;"))
    private Iterator<KineticBlockEntity> mcpack$snapshot(Set<KineticBlockEntity> set, Operation<Iterator<KineticBlockEntity>> original) {
        return new ArrayList<>(set).stream().filter(members::containsKey).iterator();
    }
}
