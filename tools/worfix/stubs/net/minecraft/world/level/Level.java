package net.minecraft.world.level;
public abstract class Level { public boolean isClientSide() { return false; } public final net.minecraft.resources.ResourceKey<Level> dimension() { return null; } public long getGameTime() { return 0; } }
