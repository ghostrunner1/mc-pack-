package ru.oleg.illagerarmor;

import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.model.HumanoidModel;
import net.minecraft.client.model.IllagerModel;
import net.minecraft.client.model.geom.EntityModelSet;
import net.minecraft.client.model.geom.ModelLayers;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.client.renderer.entity.RenderLayerParent;
import net.minecraft.client.renderer.entity.layers.HumanoidArmorLayer;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.resources.model.ModelManager;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.monster.AbstractIllager;
import net.minecraft.world.item.ArmorItem;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.client.event.EntityRenderersEvent;
import net.neoforged.neoforge.client.event.RenderLivingEvent;
import net.neoforged.neoforge.common.NeoForge;
import org.joml.Quaternionf;
import org.joml.Vector3f;

/**
 * Броня на иллагерах. Моды брони (Immersive Armors, GeckoLib) встраиваются в ванильный HumanoidArmorLayer,
 * поэтому рисуем именно им, а не своим слоем: ему подставляется «гуманоид» в позе иллагера.
 */
@Mod(value = "mcpack_illagerarmor", dist = Dist.CLIENT)
public final class IllagerArmor {
    public IllagerArmor(IEventBus modBus) {
        modBus.addListener(IllagerArmor::addLayers);
        NeoForge.EVENT_BUS.addListener(IllagerArmor::beforeRender);
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private static void addLayers(EntityRenderersEvent.AddLayers event) {
        for (EntityType<?> type : event.getEntityTypes()) {
            if (event.getRenderer((EntityType) type) instanceof LivingEntityRenderer renderer
                    && renderer.getModel() instanceof IllagerModel) {
                renderer.addLayer(new Layer(renderer, event.getEntityModels(), event.getContext().getModelManager()));
            }
        }
    }

    /** Туловище с мантией у иллагера толще человеческого и торчит сквозь нагрудник: под бронёй его сужаем. */
    private static void beforeRender(RenderLivingEvent.Pre<?, ?> event) {
        if (!(event.getEntity() instanceof AbstractIllager illager)
                || !(event.getRenderer().getModel() instanceof IllagerModel<?> model)) return;
        boolean slim = illager.getItemBySlot(EquipmentSlot.CHEST).getItem() instanceof ArmorItem
                || illager.getItemBySlot(EquipmentSlot.LEGS).getItem() instanceof ArmorItem;
        ModelPart body = model.root().getChild("body");
        body.xScale = slim ? 0.94F : 1.0F;
        body.zScale = slim ? 0.68F : 1.0F;
    }

    private static final class Layer<T extends AbstractIllager, M extends IllagerModel<T>> extends RenderLayer<T, M> {
        /** Голова иллагера на 2 пикселя выше человеческой: шлем поднимаем, чтобы макушка не торчала. */
        private static final float HEAD_LIFT = 2.0F;

        private final HumanoidModel<T> pose;
        private final HumanoidArmorLayer<T, HumanoidModel<T>, HumanoidModel<T>> armor;

        Layer(RenderLayerParent<T, M> parent, EntityModelSet models, ModelManager manager) {
            super(parent);
            pose = new HumanoidModel<>(models.bakeLayer(ModelLayers.ZOMBIE));
            RenderLayerParent<T, HumanoidModel<T>> human = new RenderLayerParent<>() {
                @Override
                public HumanoidModel<T> getModel() {
                    return pose;
                }

                @Override
                public ResourceLocation getTextureLocation(T entity) {
                    return parent.getTextureLocation(entity);
                }
            };
            armor = new HumanoidArmorLayer<>(human,
                    new HumanoidModel<>(models.bakeLayer(ModelLayers.ZOMBIE_INNER_ARMOR)),
                    new HumanoidModel<>(models.bakeLayer(ModelLayers.ZOMBIE_OUTER_ARMOR)), manager);
        }

        @Override
        public void render(PoseStack stack, MultiBufferSource buffers, int light, T entity, float limbSwing,
                           float limbSwingAmount, float partialTick, float age, float yaw, float pitch) {
            if (entity.isInvisible() && !entity.isCurrentlyGlowing() && !hasArmor(entity)) return;
            ModelPart root = getParentModel().root();
            copy(pose.head, root.getChild("head"));
            pose.head.y -= HEAD_LIFT;
            pose.hat.copyFrom(pose.head);
            copy(pose.body, root.getChild("body"));
            copyLeg(pose.leftLeg, root.getChild("left_leg"));
            copyLeg(pose.rightLeg, root.getChild("right_leg"));
            ModelPart crossed = root.getChild("arms");
            if (crossed.visible) {
                fold(pose.rightArm, crossed, -5.0F, -0.35F);
                fold(pose.leftArm, crossed, 5.0F, 0.35F);
            } else {
                copy(pose.leftArm, root.getChild("left_arm"));
                copy(pose.rightArm, root.getChild("right_arm"));
            }
            pose.young = false;
            pose.crouching = false;
            pose.riding = getParentModel().riding;
            pose.attackTime = getParentModel().attackTime;
            armor.render(stack, buffers, light, entity, limbSwing, limbSwingAmount, partialTick, age, yaw, pitch);
        }

        private static boolean hasArmor(AbstractIllager entity) {
            return entity.getArmorCoverPercentage() > 0.0F;
        }

        /** Только положение и поворот: масштаб туловища (см. beforeRender) на броню переноситься не должен. */
        private static void copy(ModelPart to, ModelPart from) {
            to.setPos(from.x, from.y, from.z);
            to.setRotation(from.xRot, from.yRot, from.zRot);
        }

        /** Fresh Animations вращает ногу вокруг ступни (y ≈ 24), а не бедра (y = 12): возвращаем точку бедра. */
        private static void copyLeg(ModelPart to, ModelPart from) {
            copy(to, from);
            if (from.y < 18.0F) return;
            Vector3f hip = new Quaternionf().rotationZYX(from.zRot, from.yRot, from.xRot).transform(new Vector3f(0, -12, 0));
            to.setPos(from.x + hip.x, from.y + hip.y, from.z + hip.z);
        }

        /** Скрещённые руки у иллагера — одна деталь; раскладываем её позу на две. */
        private static void fold(ModelPart arm, ModelPart crossed, float x, float yaw) {
            arm.setPos(x, crossed.y - 1.0F, crossed.z);
            arm.setRotation(crossed.xRot, yaw, 0.0F);
        }
    }
}
