const TBP=Java.loadClass('net.minecraft.core.BlockPos'),TMC=Java.loadClass('com.simibubi.create.content.kinetics.crafter.MechanicalCrafterBlock'),TDI=Java.loadClass('net.minecraft.core.Direction')
const RISC=Java.loadClass('io.redspace.ironsspellbooks.api.spells.ISpellContainer')
function rT(s){console.info('[G] '+s)}
function rDrops(l,x0,x1,z){var o=[];l.getEntities().forEach(q=>{if(String(q.type)==='minecraft:item'&&q.x>=x0&&q.x<x1&&Math.abs(q.z-z)<4){var it=q.item,s=it.count+'x'+it.id;if(RISC.isSpellContainer(it)){var c=RISC.get(it);s+='['+c.getActiveSpells().map(z=>z.getSpell().getSpellId()+' ур.'+z.getLevel()).join()+' ячеек '+c.getMaxSpellCount()+']'}o.push(s)}});return o.join(' ; ')}
function rCraft(srv,l,x0,z,cells,mx,my){ var c=s=>srv.runCommandSilent(s),dir={r:TDI.EAST,u:TDI.UP,d:TDI.DOWN},pts=['up','right','down','left']
  cells.forEach(q=>{var ok=false;for(var n=0;n<4&&!ok;n++){var pp=new TBP(x0+q[0],-59+q[1],z);c('setblock '+(x0+q[0])+' '+(-59+q[1])+' '+z+' air');c('setblock '+(x0+q[0])+' '+(-59+q[1])+' '+z+' create:mechanical_crafter[facing=north,pointing='+pts[n]+']');ok=TMC.getTargetDirection(l.getBlockState(pp))===dir[q[2]]}if(!ok)rT('нет направления '+q)})
  c('setblock '+(x0-1)+' '+(-59+my)+' '+z+' create:cogwheel[axis=z]');c('setblock '+(x0-1)+' '+(-59+my)+' '+(z+1)+' create:creative_motor[facing=north]{ScrollValue:128}')
  srv.scheduleInTicks(20,()=>{cells.forEach(q=>{l.getBlockEntity(new TBP(x0+q[0],-59+q[1],z)).getInventory().setStackInSlot(0,Item.of(q[3]))});cells.forEach(q=>l.getBlockEntity(new TBP(x0+q[0],-59+q[1],z)).checkCompletedRecipe(true))})
}
ServerEvents.commandRegistry(event=>{event.register(event.commands.literal('mrig').executes(ctx=>{try{
  var srv=ctx.source.server,l=srv.overworld(),c=s=>srv.runCommandSilent(s),P='irons_spellbooks:',C=P+'magic_cloth'
  c('forceload add 32 32 110 60');c('kill @e[type=item]')
  var scroll=(x,ink,rune,key)=>rCraft(srv,l,x,40,[[1,2,'d',P+'arcane_essence'],[0,1,'r',P+ink+'_ink'],[1,1,'r','minecraft:paper'],[2,1,'r',P+rune+'_rune'],[1,0,'u',key]],0,1)
  srv.scheduleInTicks(40,()=>{try{
    scroll(36,'uncommon','fire','minecraft:flint');scroll(46,'legendary','fire','minecraft:tnt')
    var M='tfmg:steel_ingot',I=P+'epic_ink'
    rCraft(srv,l,56,40,[[0,2,'r',C],[1,2,'r',M],[2,2,'d',C],[0,1,'r',I],[1,1,'r','minecraft:book'],[2,1,'r',I],[0,0,'r',C],[1,0,'r',M],[2,0,'u',C]],0,1)
    rCraft(srv,l,66,40,[[0,1,'r',C],[1,1,'r',M],[2,1,'d',C],[0,0,'r',C],[1,0,'r',P+'fire_rune'],[2,0,'r',C]],0,1)
    rCraft(srv,l,76,40,[[0,1,'r',C],[1,1,'r',P+'fire_rune'],[2,1,'d',C],[0,0,'r',C],[1,0,'r',M],[2,0,'r',C]],0,1)
    ;[[86,['minecraft:amethyst_shard','minecraft:lapis_lazuli','minecraft:redstone']],[92,[P+'uncommon_ink',P+'uncommon_ink','create:precision_mechanism',P+'arcane_essence']]].forEach(b=>{var x=b[0]
      c('setblock '+x+' -60 40 create:basin');c('setblock '+x+' -58 40 create:mechanical_mixer');c('setblock '+(x+1)+' -58 40 create:cogwheel[axis=y]');c('setblock '+(x+1)+' -57 40 create:creative_motor[facing=down]{ScrollValue:128}')
      srv.scheduleInTicks(10,()=>b[1].forEach(i=>c('summon item '+x+'.5 -59.3 40.5 {Item:{id:"'+i+'",count:1}}')))
      srv.scheduleInTicks(400,()=>{var be=l.getBlockEntity(new TBP(x,-60,40)),o=[];for(var k=0;k<9;k++){var s=be.getOutputInventory().getStackInSlot(k);if(!s.isEmpty())o.push(s.count+'x'+s.id)}rT('чаша '+x+': '+o.join(' ; '))})})
    c('setblock 98 -60 40 create:depot');c('setblock 98 -58 40 create:deployer[facing=down,axis_along_first=false]');c('setblock 98 -58 41 create:creative_motor[facing=north]{ScrollValue:128}')
    srv.scheduleInTicks(5,()=>l.getBlockEntity(new TBP(98,-58,40)).getPlayer().setItemInHand('main_hand',Item.of(P+'arcane_essence',3)))
    srv.scheduleInTicks(10,()=>c('summon item 98.5 -59 40.5 {Item:{id:"minecraft:white_wool",count:1}}'))
    srv.scheduleInTicks(300,()=>rT('депо: '+l.getBlockEntity(new TBP(98,-60,40)).getHeldItem()))
    srv.scheduleInTicks(450,()=>[36,46,56,66,76].forEach(x=>rT('крафтеры '+x+': '+rDrops(l,x-4,x+6,40))))
  }catch(e){rT('FAIL '+e)}})
}catch(e){rT('FAIL '+e)}return 1}))})
