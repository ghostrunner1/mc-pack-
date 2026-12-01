package net.neoforged.neoforge.fluids.capability;
public interface IFluidHandler { enum FluidAction { EXECUTE, SIMULATE; public boolean execute() { return this == EXECUTE; } } }
