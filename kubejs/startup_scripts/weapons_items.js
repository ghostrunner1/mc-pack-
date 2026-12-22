// Общие данные крафта оружия: классы, эпохи, модели. Читают startup (предметы) и server_scripts/weapons.js (рецепты).
// Модель: [эпоха, класс, id TaCZ, название, режим огня]. Стволы TaCZ с типом dmr и sniper — один класс sniper.
global.mcpackWeapons = {
  // uses — сколько пушек можно собрать по одному чертежу
  epochs: { 1: { uses: 3 }, 2: { uses: 3 }, 3: { uses: 2 }, 4: { uses: 1 } },
  classes: {
    1: ['pistol', 'shotgun', 'sniper'],
    2: ['pistol', 'smg', 'shotgun', 'rifle', 'sniper'],
    3: ['pistol', 'smg', 'rifle', 'sniper', 'mg', 'launcher'],
    4: ['pistol', 'shotgun', 'rifle', 'sniper', 'mg', 'launcher']
  },
  names: {
    pistol: ['пистолета', 'пистолет'], smg: ['ПП', 'ПП'], shotgun: ['дробовика', 'дробовик'],
    rifle: ['винтовки', 'винтовка'], sniper: ['снайперской винтовки', 'снайперская винтовка'],
    mg: ['пулемёта', 'пулемёт'], launcher: ['гранатомёта', 'гранатомёт']
  },
  guns: [
    [1, 'pistol', 'glock_17', 'Glock 17', 'SEMI'],
    [1, 'pistol', 'm1911', 'M1911', 'SEMI'],
    [1, 'pistol', 'm9a4', 'M9A4', 'SEMI'],
    [1, 'pistol', 'rhino357', '.357 Rhino Revolver', 'SEMI'],
    [1, 'pistol', 'taurus943', '.22 Modle 943 Revolver', 'SEMI'],
    [1, 'shotgun', 'db_long', 'DB-4 Ursus', 'SEMI'],
    [1, 'shotgun', 'db_short', 'DB-2 Durin', 'BURST'],
    [1, 'shotgun', 'm1897', 'M1897 “Trench Gun”', 'AUTO'],
    [1, 'shotgun', 'm870', 'M870', 'SEMI'],
    [1, 'sniper', 'kar98', 'Mauser Kar98k Rifle', 'SEMI'],
    [1, 'sniper', 'm1866', 'Winchester 1866 Rifle', 'AUTO'],
    [1, 'sniper', 'springfield1873', 'Springfield 1873 Trapdoor Rifle', 'SEMI'],
    [2, 'pistol', 'b93r', 'B93R', 'BURST'],
    [2, 'pistol', 'cz75', 'CZ 75', 'AUTO'],
    [2, 'pistol', 'deagle', 'Deagle 50', 'SEMI'],
    [2, 'pistol', 'hk_mk23', 'MK23 Offensive Pistol', 'SEMI'],
    [2, 'pistol', 'lonetrail', '.30-06 Lonetrail Hand Cannon', 'SEMI'],
    [2, 'pistol', 'p320', 'P320', 'SEMI'],
    [2, 'pistol', 'tec_9', 'TEC-9', 'AUTO'],
    [2, 'smg', 'hk_mp5a5', 'HK-MP5A5', 'AUTO'],
    [2, 'smg', 'ump45', 'UMP45 SMG', 'AUTO'],
    [2, 'smg', 'uzi', 'UZI', 'AUTO'],
    [2, 'shotgun', 'm1014', 'M1014 Battle Shotgun', 'SEMI'],
    [2, 'shotgun', 'spas_12', 'SPAS-12 Multi-purpose Shotgun', 'SEMI'],
    [2, 'rifle', 'ak47', 'AKM', 'AUTO'],
    [2, 'rifle', 'ak74m', 'AK-74M', 'AUTO'],
    [2, 'rifle', 'm16a1', 'M16A1 Service Rifle', 'AUTO'],
    [2, 'rifle', 'm16a4', 'M16A4 Service Rifle', 'BURST'],
    [2, 'rifle', 'type_81', 'Type 81-1 Service Rifle', 'AUTO'],
    [2, 'sniper', 'm700', 'M700 Sniper Rifle', 'SEMI'],
    [2, 'sniper', 'sks_tactical', 'Sks Tactical Rifle', 'SEMI'],
    [3, 'pistol', 'deagle_golden', 'Golden Deagle 357', 'SEMI'],
    [3, 'pistol', 'timeless50', 'Timeless .50 Z-Type', 'SEMI'],
    [3, 'smg', 'hk_mp7a1', 'MP7A1 PDW', 'AUTO'],
    [3, 'smg', 'p90', 'P90 PDW', 'AUTO'],
    [3, 'smg', 'vector45', 'Vector SMG', 'AUTO'],
    [3, 'rifle', 'ak12', 'AK-12 Assault Rifle', 'AUTO'],
    [3, 'rifle', 'aug', 'AUG', 'AUTO'],
    [3, 'rifle', 'fn_fal', 'FN FAL Battle Rifle', 'SEMI'],
    [3, 'rifle', 'g36k', 'G36K', 'AUTO'],
    [3, 'rifle', 'hk416d', 'HK-416A5', 'AUTO'],
    [3, 'rifle', 'hk_g3', 'HK G3 Battle rifle', 'SEMI'],
    [3, 'rifle', 'm4a1', 'M4A1 Carbine', 'AUTO'],
    [3, 'rifle', 'mcx_spear_lt', 'MCX Spear LT', 'AUTO'],
    [3, 'rifle', 'mk18', 'MK18 MOD 1', 'AUTO'],
    [3, 'rifle', 'qbz_191', 'QBZ-191 Assault Rifle', 'AUTO'],
    [3, 'rifle', 'qbz_95', 'QBZ-95 "Longbow"', 'AUTO'],
    [3, 'rifle', 'qr_24', 'QR-24 "Prototype" Assault Rifle', 'AUTO'],
    [3, 'rifle', 'scar_h', 'SCAR-H Battle Rifle', 'SEMI'],
    [3, 'rifle', 'scar_l', 'SCAR-L Assault Rifle', 'AUTO'],
    [3, 'rifle', 'urgi', 'URGI Assault Rifle', 'AUTO'],
    [3, 'sniper', 'mk14', 'MK14 EBR', 'SEMI'],
    [3, 'sniper', 'scar_mk20', 'SCAR-MK20 DMR', 'SEMI'],
    [3, 'sniper', 'spr15hb', 'SPR-15 HB "Sagittarius"', 'SEMI'],
    [3, 'sniper', 'svd', 'SVD', 'SEMI'],
    [3, 'mg', 'm249', 'M249 Machine Gun', 'AUTO'],
    [3, 'mg', 'rpk', 'RPK', 'AUTO'],
    [3, 'launcher', 'm320', 'M320 Grenade Launcher', 'SEMI'],
    [4, 'pistol', 'taurus500', 'Taurus "Raging Hunter" Hand Cannon', 'SEMI'],
    [4, 'shotgun', 'aa12', 'AA12 Shotgun', 'SEMI'],
    [4, 'rifle', 'hcar', 'H.C.A.R "Heavy Counter-Assault Rifle"', 'AUTO'],
    [4, 'sniper', 'ai_awp', 'Accuracy International AWM', 'SEMI'],
    [4, 'sniper', 'hm50b', 'HM50B .50 Cal Antimaterial', 'SEMI'],
    [4, 'sniper', 'm107', 'M107 Sniper Rifle', 'SEMI'],
    [4, 'sniper', 'm95', 'M95 .50 Cal Antimaterial', 'SEMI'],
    [4, 'sniper', 'mrad', 'MRAD Sniper Rifle', 'SEMI'],
    [4, 'mg', 'fn_evolys', 'FN EVOLYS Machine Gun', 'AUTO'],
    [4, 'mg', 'minigun', 'M134 Minigun', 'AUTO'],
    [4, 'mg', 'pkm', 'PKM GPMG', 'AUTO'],
    [4, 'launcher', 'rpg7', 'RPG-7', 'SEMI']
  ]
}

StartupEvents.registry('item', event => {
  var W = global.mcpackWeapons
  var metal = { 1: 'латунный', 2: 'железный', 3: 'стальной', 4: 'усиленный' }
  for (var e = 1; e <= 4; e++) {
    event.create('mcpack:gun_barrel_' + e).displayName('Ствол: ' + metal[e] + ' (Э' + e + ')').texture('mcpack:item/weapons/gun_barrel_' + e)
    event.create('mcpack:gun_stock_' + e).displayName('Приклад (Э' + e + ')').texture('mcpack:item/weapons/gun_stock_' + e)
    W.classes[e].forEach(c => {
      var n = W.names[c]
      var fem = c === 'rifle' || c === 'sniper'
      event.create('mcpack:receiver_' + c + '_' + e).displayName('Коробка ' + n[0] + ' (Э' + e + ')').texture('mcpack:item/weapons/receiver_' + c + '_' + e)
      event.create('mcpack:unfinished_' + c + '_' + e, 'create:sequenced_assembly').displayName((fem ? 'Незавершённая ' : 'Незавершённый ') + n[1] + ' (Э' + e + ')').texture('mcpack:item/weapons/unfinished_' + c + '_' + e)
      event.create('mcpack:assembled_' + c + '_' + e).displayName((fem ? 'Собранная ' : 'Собранный ') + n[1] + ' (Э' + e + ')').unstackable().texture('mcpack:item/weapons/assembled_' + c + '_' + e)
    })
  }
  W.guns.forEach(g => {
    var b = event.create('mcpack:blueprint_' + g[2]).displayName('Чертёж: ' + g[3]).texture('mcpack:item/weapons/blueprint_' + g[1] + '_' + g[0])
    // Прочность тратит сам деплоер Create; одноразовый (uses 1) он просто расходует.
    if (W.epochs[g[0]].uses > 1) b.maxDamage(W.epochs[g[0]].uses)
    else b.unstackable()
  })
})
