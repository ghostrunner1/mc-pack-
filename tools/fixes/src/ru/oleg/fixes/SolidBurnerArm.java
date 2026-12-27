package ru.oleg.fixes;

import com.simibubi.create.content.kinetics.mechanicalArm.AllArmInteractionPointTypes;
import com.simibubi.create.content.kinetics.mechanicalArm.ArmInteractionPoint;
import com.simibubi.create.content.kinetics.mechanicalArm.ArmInteractionPointType;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;

/**
 * Create: Propulsion не объявляет твердотопливную горелку целью механической руки, хотя топливо та принимает
 * как обычный контейнер. Рука только кладёт, как и у горелки всполоха.
 */
public final class SolidBurnerArm extends ArmInteractionPointType {
    private static final ResourceLocation BURNER = ResourceLocation.fromNamespaceAndPath("createpropulsion", "solid_burner");

    @Override
    public boolean canCreatePoint(Level level, BlockPos pos, BlockState state) {
        return BuiltInRegistries.BLOCK.getKey(state.getBlock()).equals(BURNER);
    }

    @Override
    public ArmInteractionPoint createPoint(Level level, BlockPos pos, BlockState state) {
        return new AllArmInteractionPointTypes.DepositOnlyArmInteractionPoint(this, level, pos, state);
    }
}
