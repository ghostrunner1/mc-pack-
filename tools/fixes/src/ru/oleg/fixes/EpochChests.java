package ru.oleg.fixes;

import com.mojang.serialization.Codec;
import com.mojang.serialization.MapCodec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import dev.latvian.mods.kubejs.core.WithPersistentData;
import it.unimi.dsi.fastutil.objects.ObjectArrayList;
import java.util.List;
import java.util.regex.Pattern;
import net.minecraft.core.BlockPos;
import net.minecraft.core.HolderLookup;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.level.storage.loot.LootContext;
import net.minecraft.world.level.storage.loot.parameters.LootContextParams;
import net.minecraft.world.level.storage.loot.predicates.LootItemCondition;
import net.neoforged.neoforge.common.loot.IGlobalLootModifier;
import net.neoforged.neoforge.common.loot.LootModifier;

/** Сундуки по эпохам: вычищает мусор и вехи будущих эпох, добавляет находку текущей. Настройка — kubejs/server_scripts/loot.js. */
public final class EpochChests extends LootModifier {
    public record Tier(Pattern match, String table, float chance) {
        static final Codec<Tier> CODEC = RecordCodecBuilder.create(i -> i.group(
                Codec.STRING.xmap(Pattern::compile, Pattern::pattern).fieldOf("match").forGetter(Tier::match),
                Codec.STRING.optionalFieldOf("table", "").forGetter(Tier::table),
                Codec.FLOAT.optionalFieldOf("chance", 0f).forGetter(Tier::chance)).apply(i, Tier::new));
    }

    /** Предметы из тега tag не выпадают из таблиц match до эпохи epoch, если сундук не в измерении home. */
    public record Gate(Pattern match, ResourceLocation home, int epoch, TagKey<Item> tag) {
        static final Codec<Gate> CODEC = RecordCodecBuilder.create(i -> i.group(
                Codec.STRING.xmap(Pattern::compile, Pattern::pattern).fieldOf("match").forGetter(Gate::match),
                ResourceLocation.CODEC.fieldOf("home").forGetter(Gate::home),
                Codec.INT.fieldOf("epoch").forGetter(Gate::epoch),
                TagKey.codec(Registries.ITEM).fieldOf("tag").forGetter(Gate::tag)).apply(i, Gate::new));

        boolean blocks(ItemStack stack, String table, ResourceLocation dimension, int now) {
            return now < epoch && stack.is(tag) && !dimension.equals(home) && match.matcher(table).find();
        }
    }

    public static final MapCodec<EpochChests> CODEC = RecordCodecBuilder.mapCodec(i -> codecStart(i).and(i.group(
            Codec.FLOAT.fieldOf("junk_keep").forGetter(m -> m.junkKeep),
            Codec.INT.fieldOf("cell").forGetter(m -> m.cell),
            Codec.FLOAT.listOf().fieldOf("decay").forGetter(m -> m.decay),
            Tier.CODEC.listOf().fieldOf("tiers").forGetter(m -> m.tiers),
            Gate.CODEC.listOf().optionalFieldOf("gates", List.of()).forGetter(m -> m.gates))).apply(i, EpochChests::new));

    private static final int LAST_EPOCH = 4;
    private static final TagKey<Item> JUNK = tag("loot_junk");

    private final float junkKeep;
    private final int cell;
    private final List<Float> decay;
    private final List<Tier> tiers;
    private final List<Gate> gates;

    public EpochChests(LootItemCondition[] conditions, float junkKeep, int cell, List<Float> decay, List<Tier> tiers, List<Gate> gates) {
        super(conditions);
        this.junkKeep = junkKeep;
        this.cell = cell;
        this.decay = decay;
        this.tiers = tiers;
        this.gates = gates;
    }

    private static TagKey<Item> tag(String path) {
        return TagKey.create(Registries.ITEM, ResourceLocation.fromNamespaceAndPath("mcpack", path));
    }

    @Override
    protected ObjectArrayList<ItemStack> doApply(ObjectArrayList<ItemStack> loot, LootContext ctx) {
        var id = ctx.getQueriedLootTableId().toString();
        Tier tier = null;
        for (var t : tiers) {
            if (t.match().matcher(id).find()) {
                tier = t;
                break;
            }
        }
        if (tier == null || tier.table().isEmpty()) return loot;

        var random = ctx.getRandom();
        int epoch = Math.max(0, Math.min(LAST_EPOCH, ((WithPersistentData) ctx.getLevel().getServer()).kjs$getPersistentData().getInt("epoch")));
        var dimension = ctx.getLevel().dimension().location();
        var out = new ObjectArrayList<ItemStack>();
        ItemStack spare = null;
        for (var stack : loot) {
            if (stack.isEmpty() || isFuture(stack, epoch)) continue;
            if (gates.stream().anyMatch(g -> g.blocks(stack, id, dimension, epoch))) continue;
            if (stack.is(JUNK) && random.nextFloat() >= junkKeep) spare = stack;
            else out.add(stack);
        }
        if (random.nextFloat() < tier.chance() * nextShare(ctx)) {
            var key = ResourceKey.create(Registries.LOOT_TABLE, ResourceLocation.fromNamespaceAndPath("mcpack", "epoch/" + epoch + "_" + tier.table()));
            ctx.getResolver().get(Registries.LOOT_TABLE, key).ifPresent(t -> t.value().getRandomItemsRaw(ctx, out::add));
        }
        if (out.isEmpty() && spare != null) out.add(spare);
        return out;
    }

    private static boolean isFuture(ItemStack stack, int epoch) {
        for (int e = epoch + 1; e <= LAST_EPOCH; e++) if (stack.is(tag("epoch_gate/" + e))) return true;
        return false;
    }

    /** Чем больше сундуков уже вскрыто на этом участке, тем меньше шанс: большие постройки не заваливают добром. */
    private float nextShare(LootContext ctx) {
        var origin = ctx.getParamOrNull(LootContextParams.ORIGIN);
        if (origin == null) return decay.getLast();
        var pos = BlockPos.containing(origin);
        var opened = ctx.getLevel().getDataStorage().computeIfAbsent(Opened.FACTORY, "mcpack_opened_chests");
        return decay.get(Math.min(opened.next(Math.floorDiv(pos.getX(), cell) + "," + Math.floorDiv(pos.getZ(), cell)), decay.size() - 1));
    }

    @Override
    public MapCodec<? extends IGlobalLootModifier> codec() {
        return CODEC;
    }

    static final class Opened extends SavedData {
        static final SavedData.Factory<Opened> FACTORY = new SavedData.Factory<>(Opened::new, Opened::load);
        private CompoundTag cells = new CompoundTag();

        static Opened load(CompoundTag tag, HolderLookup.Provider lookup) {
            var data = new Opened();
            data.cells = tag.getCompound("cells");
            return data;
        }

        int next(String key) {
            int n = cells.getInt(key);
            cells.putInt(key, n + 1);
            setDirty();
            return n;
        }

        @Override
        public CompoundTag save(CompoundTag tag, HolderLookup.Provider lookup) {
            tag.put("cells", cells.copy());
            return tag;
        }
    }
}
