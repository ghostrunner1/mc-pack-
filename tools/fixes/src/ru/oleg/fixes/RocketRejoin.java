package ru.oleg.fixes;

import com.lightning.northstar.contraption.rocket.LaunchStatus;
import com.lightning.northstar.contraption.rocket.RocketContraptionEntity;
import com.lightning.northstar.contraption.rocket.packet.RocketSeatsPacket;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import net.createmod.catnip.platform.CatnipServices;
import net.minecraft.ChatFormatting;
import net.minecraft.core.BlockPos;
import net.minecraft.core.HolderLookup;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.levelgen.Heightmap;
import net.minecraft.world.level.portal.DimensionTransition;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.phys.Vec3;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent;
import net.neoforged.neoforge.event.entity.player.PlayerEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

/**
 * Northstar: вышедший в полёте игрок после захода падал мимо ракеты. Create не сохраняет контрапцию вместе с игроком,
 * ракета остаётся в мире одна. Запоминаем ракету и место в ней, без людей ракета замирает, а после захода сажаем обратно.
 * Ракета села без игрока — ставим рядом с ней, погибла в воздухе — возвращаем домой живым и с вещами.
 */
public final class RocketRejoin {
    private static final String TICKET = "mcpackRocket";
    private static final String WAITING = "mcpackWaiting";
    private static final int GRACE = 200;   // столько ракета висит после возвращения, чтобы взять управление
    private static final int SEARCH = 300;  // столько ищем ракету: сущности чанка грузятся не сразу
    private static final Map<UUID, Integer> HELD = new HashMap<>();
    private static final Map<UUID, Long> HOVER = new HashMap<>();

    private RocketRejoin() {}

    public static void register(IEventBus bus) {
        bus.addListener(RocketRejoin::loggedOut);
        bus.addListener(RocketRejoin::loggedIn);
        bus.addListener(RocketRejoin::playerTick);
        bus.addListener(RocketRejoin::damage);
    }

    /** Вызывает миксин в начале хода ракеты: true — в этот тик она стоит на месте. */
    public static boolean frozen(RocketContraptionEntity rocket) {
        if (!(rocket.level() instanceof ServerLevel level)) return false;
        CompoundTag waiting = rocket.getPersistentData().getCompound(WAITING);
        boolean flying = rocket.getStatus() != LaunchStatus.WAITING;
        if (!waiting.isEmpty() && (rocket.tickCount % 20 == 0 || !flying)) Seen.get(level.getServer()).put(rocket, !flying);
        if (!flying) {
            HOVER.remove(rocket.getUUID());
            if (!waiting.isEmpty()) rocket.getPersistentData().remove(WAITING);
            return false;
        }
        Long until = HOVER.get(rocket.getUUID());
        if (until != null) {
            long left = until - level.getGameTime();
            if (left > 0) {
                if (left % 20 == 0) rocket.getPassengers().forEach(p -> {
                    if (p instanceof ServerPlayer player) player.displayClientMessage(Component.literal("Ракета ждала вас. Возьмите управление, полёт продолжится через " + left / 20 + " с").withStyle(ChatFormatting.GOLD), true);
                });
                return true;
            }
            HOVER.remove(rocket.getUUID());
        }
        return !waiting.isEmpty() && rocket.getPassengers().stream().noneMatch(ServerPlayer.class::isInstance);
    }

    private static boolean remember(ServerPlayer player) {
        if (!(player.getVehicle() instanceof RocketContraptionEntity rocket) || rocket.getStatus() == LaunchStatus.WAITING) return false;
        CompoundTag tag = new CompoundTag();
        tag.putUUID("Rocket", rocket.getUUID());
        Integer seat = rocket.getContraption().getSeatMapping().get(player.getUUID());
        Vec3 offset = rocket.getVirtualSeats().get(player.getUUID());
        if (offset == null) offset = player.position().subtract(rocket.position());
        tag.putInt("Seat", seat == null ? -1 : seat);
        tag.putDouble("X", offset.x);
        tag.putDouble("Y", offset.y);
        tag.putDouble("Z", offset.z);
        player.getPersistentData().put(TICKET, tag);
        return true;
    }

    private static void loggedOut(PlayerEvent.PlayerLoggedOutEvent event) {
        if (!(event.getEntity() instanceof ServerPlayer player)) return;
        HELD.remove(player.getUUID());
        if (!remember(player)) return;
        RocketContraptionEntity rocket = (RocketContraptionEntity) player.getVehicle();
        CompoundTag waiting = rocket.getPersistentData().getCompound(WAITING);
        waiting.putBoolean(player.getStringUUID(), true);
        rocket.getPersistentData().put(WAITING, waiting);
        Seen.get(player.server).put(rocket, false);
    }

    private static void loggedIn(PlayerEvent.PlayerLoggedInEvent event) {
        if (event.getEntity() instanceof ServerPlayer player && player.getPersistentData().contains(TICKET) && !player.isPassenger()) HELD.put(player.getUUID(), 0);
    }

    private static void damage(LivingIncomingDamageEvent event) {
        if (!HELD.isEmpty() && HELD.containsKey(event.getEntity().getUUID())) event.setCanceled(true);
    }

    private static void playerTick(PlayerTickEvent.Post event) {
        if (!(event.getEntity() instanceof ServerPlayer player)) return;
        Integer held = HELD.get(player.getUUID());
        if (held != null) {
            hold(player, held);
        } else if (player.tickCount % 10 == 0 && !remember(player) && player.getPersistentData().contains(TICKET)) {
            player.getPersistentData().remove(TICKET);
        }
    }

    private static void hold(ServerPlayer player, int ticks) {
        CompoundTag tag = player.getPersistentData().getCompound(TICKET);
        if (!tag.hasUUID("Rocket") || !player.isAlive()) {
            done(player);
            return;
        }
        UUID id = tag.getUUID("Rocket");
        Vec3 offset = new Vec3(tag.getDouble("X"), tag.getDouble("Y"), tag.getDouble("Z"));
        CompoundTag seen = Seen.get(player.server).rockets.getCompound(id.toString());
        RocketContraptionEntity rocket = find(player.server, id);
        if (rocket != null && rocket.getContraption() != null) {
            if (rocket.level() != player.level() || rocket.distanceToSqr(player) > 64 * 64) {
                put(player, (ServerLevel) rocket.level(), rocket.position().add(offset));
            } else if (rocket.getStatus() == LaunchStatus.WAITING) {
                land(player, rocket.position().add(offset));
            } else {
                board(player, rocket, tag.getInt("Seat"), offset);
            }
            return;
        }
        if (seen.getBoolean("Landed") && ticks > 40) {
            ServerLevel level = level(player.server, seen);
            if (level != null) {
                land(player, new Vec3(seen.getDouble("X"), seen.getDouble("Y"), seen.getDouble("Z")).add(offset));
                return;
            }
        }
        if (ticks > SEARCH) {
            done(player);
            Seen.get(player.server).forget(id);
            player.fallDistance = 0;
            DimensionTransition home = player.findRespawnPositionAndUseSpawnBlock(true, DimensionTransition.DO_NOTHING);
            player.changeDimension(home);
            player.setDeltaMovement(Vec3.ZERO);
            player.sendSystemMessage(Component.literal("Ракета погибла без вас. Вы дома, вещи целы.").withStyle(ChatFormatting.GOLD));
            return;
        }
        HELD.put(player.getUUID(), ticks + 1);
        ServerLevel level = level(player.server, seen);
        if (level != null && ticks % 5 == 0) put(player, level, new Vec3(seen.getDouble("X"), seen.getDouble("Y"), seen.getDouble("Z")).add(offset));
        else if (ticks % 5 == 0) put(player, player.serverLevel(), player.position());
    }

    private static void done(ServerPlayer player) {
        HELD.remove(player.getUUID());
        player.getPersistentData().remove(TICKET);
    }

    private static void put(ServerPlayer player, ServerLevel level, Vec3 pos) {
        player.fallDistance = 0;
        player.setDeltaMovement(Vec3.ZERO);
        player.teleportTo(level, pos.x, pos.y, pos.z, player.getYRot(), player.getXRot());
    }

    private static void board(ServerPlayer player, RocketContraptionEntity rocket, int seat, Vec3 offset) {
        boolean alone = rocket.getPassengers().stream().noneMatch(ServerPlayer.class::isInstance);
        player.fallDistance = 0;
        if (seat >= 0 && seat < rocket.getContraption().getSeats().size() && !rocket.getContraption().getSeatMapping().containsValue(seat)) {
            rocket.addSittingPassenger(player, seat);
        } else {
            player.startRiding(rocket, true);
            rocket.getVirtualSeats().put(player.getUUID(), offset);
            CatnipServices.NETWORK.sendToClientsTrackingEntity(rocket, new RocketSeatsPacket(rocket.getId(), rocket.getVirtualSeats()));
        }
        CompoundTag waiting = rocket.getPersistentData().getCompound(WAITING);
        waiting.remove(player.getStringUUID());
        rocket.getPersistentData().put(WAITING, waiting);
        if (waiting.isEmpty()) Seen.get(player.server).forget(rocket.getUUID());
        if (alone) HOVER.put(rocket.getUUID(), rocket.level().getGameTime() + GRACE);
        done(player);
    }

    /** Ракета уже стоит на земле: место в ней, а если занято — ближайшее свободное рядом. */
    private static void land(ServerPlayer player, Vec3 pos) {
        ServerLevel level = player.serverLevel();
        for (int r = 0; r <= 8; r++) {
            for (int dx = -r; dx <= r; dx++) {
                for (int dz = -r; dz <= r; dz++) {
                    if (Math.max(Math.abs(dx), Math.abs(dz)) != r) continue;
                    BlockPos at = BlockPos.containing(pos.x + dx, pos.y, pos.z + dz);
                    int y = r == 0 ? at.getY() : level.getHeight(Heightmap.Types.MOTION_BLOCKING, at.getX(), at.getZ());
                    Vec3 spot = new Vec3(at.getX() + 0.5, y + 0.1, at.getZ() + 0.5);
                    if (Math.abs(y - pos.y) > 24 || level.containsAnyLiquid(player.getDimensions(player.getPose()).makeBoundingBox(spot))) continue;
                    if (!level.noCollision(player, player.getDimensions(player.getPose()).makeBoundingBox(spot))) continue;
                    done(player);
                    put(player, level, spot);
                    player.sendSystemMessage(Component.literal("Ракета села, пока вас не было.").withStyle(ChatFormatting.GOLD));
                    return;
                }
            }
        }
        done(player);
        put(player, level, Vec3.atBottomCenterOf(level.getHeightmapPos(Heightmap.Types.MOTION_BLOCKING, BlockPos.containing(pos))));
    }

    private static RocketContraptionEntity find(MinecraftServer server, UUID id) {
        for (ServerLevel level : server.getAllLevels()) {
            Entity entity = level.getEntity(id);
            if (entity instanceof RocketContraptionEntity rocket && !rocket.isRemoved()) return rocket;
        }
        return null;
    }

    private static ServerLevel level(MinecraftServer server, CompoundTag seen) {
        ResourceLocation id = ResourceLocation.tryParse(seen.getString("Dim"));
        return seen.isEmpty() || id == null ? null : server.getLevel(ResourceKey.create(Registries.DIMENSION, id));
    }

    /** Где в последний раз видели ракеты, которые кого-то ждут. */
    private static final class Seen extends SavedData {
        private final CompoundTag rockets;

        private Seen(CompoundTag rockets) {
            this.rockets = rockets;
        }

        static Seen get(MinecraftServer server) {
            return server.overworld().getDataStorage().computeIfAbsent(new Factory<>(() -> new Seen(new CompoundTag()), (tag, provider) -> new Seen(tag.getCompound("Rockets"))), "mcpack_rockets");
        }

        void put(RocketContraptionEntity rocket, boolean landed) {
            CompoundTag tag = new CompoundTag();
            tag.putString("Dim", rocket.level().dimension().location().toString());
            tag.putDouble("X", rocket.getX());
            tag.putDouble("Y", rocket.getY());
            tag.putDouble("Z", rocket.getZ());
            tag.putBoolean("Landed", landed);
            rockets.put(rocket.getStringUUID(), tag);
            setDirty();
        }

        void forget(UUID id) {
            rockets.remove(id.toString());
            setDirty();
        }

        @Override
        public CompoundTag save(CompoundTag tag, HolderLookup.Provider provider) {
            tag.put("Rockets", rockets);
            return tag;
        }
    }
}
