B, T = (lambda n: {'above_bottom': n}), (lambda n: {'below_top': n})

# крупные жилы
iron = ore('iron_vein', 'iron_ore', 27)
coal = ore('coal_vein', 'coal_ore', 27)
copper = ore('copper_vein', 'copper_ore', 27)
zinc = ore('zinc_vein', 'zinc_ore', 27, ns='create')
gold = ore('gold_vein', 'gold_ore', 24)
redstone = ore('redstone_vein', 'redstone_ore', 24)

place('minecraft:ore_iron_middle', iron, 0.65, -48, 64)
place('minecraft:ore_iron_upper', iron, 5, 80, 384, 'trapezoid')
place('minecraft:ore_coal_lower', coal, 2.15, 0, 160, 'trapezoid')
place('minecraft:ore_coal_upper', coal, 6, 136, T(0))
place('minecraft:ore_copper', copper, 0.92, -16, 112, 'trapezoid')
place('minecraft:ore_copper_large', copper, 4.5, -16, 112, 'trapezoid')
place('create:zinc_ore', zinc, 0.66, -63, 70, extra={'type': 'create:config_filter'})
place('minecraft:ore_gold', gold, 0.31, -64, 32, 'trapezoid')
place('minecraft:ore_gold_extra', gold, 4, 32, 256)
place('minecraft:ore_redstone', redstone, 0.41, B(0), 15)
place('regions_unexplored:special/ore_redstone_large', redstone, 6, B(0), 112, 'trapezoid')
place('terralith:cave/fungal/ore_coal_extra', coal, 10, -32, 160)

# мелкие жилы для старта
place('minecraft:ore_iron_small', ore('iron_starter', 'iron_ore', 8), 5, 40, 110)
place('mcpack:ore_coal_starter', ore('coal_starter', 'coal_ore', 12), 5, 40, 110)
place('mcpack:ore_copper_starter', ore('copper_starter', 'copper_ore', 10), 5, 40, 110)
place('mcpack:ore_zinc_starter', ore('zinc_starter', 'zinc_ore', 9, ns='create'), 3, 35, 90, extra={'type': 'create:config_filter'})
place('minecraft:ore_redstone_lower', ore('redstone_small', 'redstone_ore', 8), 2, B(-32), B(32), 'trapezoid')
files['data/mcpack/neoforge/biome_modifier/starter_ores.json'] = {
    'type': 'neoforge:add_features', 'biomes': '#minecraft:is_overworld', 'step': 'underground_ores',
    'features': ['mcpack:ore_coal_starter', 'mcpack:ore_copper_starter', 'mcpack:ore_zinc_starter']}

# TFMG
tf = lambda o: {'type': 'tfmg:config_boolean', 'enabled_when': True, 'option': f'tfmg:{o}'}
place('tfmg:lead_ore', ore('lead_vein', 'lead_ore', 24, ns='tfmg'), 0.66, -15, 80, extra=tf('lead_ore'))
place('tfmg:nickel_ore', ore('nickel_vein', 'nickel_ore', 24, ns='tfmg'), 0.5, -63, 20, extra=tf('nickel_ore'))
place('tfmg:lithium_ore', ore('lithium_vein', 'lithium_ore', 17, ns='tfmg'), 0.38, -63, -5, extra=tf('lithium_ore'))
place('tfmg:bauxite', 'tfmg:bauxite', 0, -30, 70, extra=tf('bauxite'), first={'type': 'minecraft:rarity_filter', 'chance': 28})

# алмазы
place('minecraft:ore_diamond', ore('diamond_small', 'diamond_ore', 7, .5), 2.5, B(-80), B(80), 'trapezoid')
place('minecraft:ore_diamond_medium', ore('diamond_medium', 'diamond_ore', 11, .5), 0.8, -64, -4)
place('minecraft:ore_diamond_buried', ore('diamond_buried', 'diamond_ore', 11, 1.0), 1.6, B(-80), B(80), 'trapezoid')
place('minecraft:ore_diamond_large', ore('diamond_large', 'diamond_ore', 16, .7), 0, B(-80), B(80), 'trapezoid', first={'type': 'minecraft:rarity_filter', 'chance': 11})
