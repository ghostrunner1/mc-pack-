package st;
import com.simibubi.create.foundation.data.CreateRegistrate;
import com.tterrag.registrate.util.OneTimeEventReceiver;
import java.util.*; import java.util.concurrent.*; import java.util.concurrent.atomic.*;
import net.neoforged.bus.api.*; import net.neoforged.fml.common.Mod; import net.neoforged.fml.event.IModBusEvent;
@Mod("stress")
public class St {
  public static class Ev extends Event implements IModBusEvent {}
  public St() throws Exception {
    var L = org.slf4j.LoggerFactory.getLogger("STRESS");
    var uf = Class.forName("sun.misc.Unsafe").getDeclaredField("theUnsafe"); uf.setAccessible(true); var U = (sun.misc.Unsafe) uf.get(null);
    java.lang.reflect.Field f = null; for (var x : OneTimeEventReceiver.class.getDeclaredFields()) if (x.getName().contains("flushedOwners")) f = x;
    L.info("[S] field {}", f); if (f == null) return;
    int T = 8, M = 160, R = 400; var p = Executors.newFixedThreadPool(T); var dup = new AtomicInteger(); var miss = new AtomicInteger(); var bad = new AtomicInteger(); var err = new ConcurrentHashMap<String,Integer>();
    for (int q = 0; q < R; q++) {
      U.putObjectVolatile(U.staticFieldBase(f), U.staticFieldOffset(f), new HashSet<Object>());
      var bar = new CyclicBarrier(T); var done = new CountDownLatch(T); var hit = new AtomicBoolean();
      for (int t = 0; t < T; t++) { String id = "s" + q + "_" + t + "_"; p.submit(() -> { try { bar.await();
        for (int k = 0; k < M / T; k++) { try {
          var n = new AtomicInteger(); var r = CreateRegistrate.create(id + k);
          OneTimeEventReceiver.addModListener(r, Ev.class, e -> n.incrementAndGet());
          IEventBus b = BusBuilder.builder().markerType(IModBusEvent.class).build();
          r.registerEventListeners(b); b.post(new Ev());
          if (n.get() > 1) { dup.incrementAndGet(); hit.set(true); } if (n.get() == 0) { miss.incrementAndGet(); hit.set(true); }
        } catch (Throwable e) { err.merge(e.getClass().getSimpleName(), 1, Integer::sum); hit.set(true); } }
      } catch (Throwable e) {} finally { done.countDown(); } }); }
      done.await(20, TimeUnit.SECONDS); if (hit.get()) bad.incrementAndGet();
    }
    p.shutdownNow(); L.info("[S] launches={} bad={} twice={} never={} errors={}", R, bad, dup, miss, err);
  }
}
