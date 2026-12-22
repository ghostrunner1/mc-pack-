package ru.oleg.fixes.mixin;

import com.llamalad7.mixinextras.injector.wrapmethod.WrapMethod;
import com.llamalad7.mixinextras.injector.wrapoperation.Operation;
import com.tterrag.registrate.AbstractRegistrate;
import com.tterrag.registrate.util.OneTimeEventReceiver;
import java.util.function.Consumer;
import net.neoforged.bus.api.EventPriority;
import org.spongepowered.asm.mixin.Mixin;

@Mixin(value = OneTimeEventReceiver.class, remap = false)
public abstract class OneTimeEventReceiverMixin {
    @WrapMethod(method = "addModListener(Lcom/tterrag/registrate/AbstractRegistrate;Lnet/neoforged/bus/api/EventPriority;Ljava/lang/Class;Ljava/util/function/Consumer;)V")
    private static void mcpack$oneThreadAtATime(AbstractRegistrate<?> owner, EventPriority priority, Class<?> type, Consumer<?> listener, Operation<Void> original) {
        synchronized (OneTimeEventReceiver.class) {
            original.call(owner, priority, type, listener);
        }
    }
}
