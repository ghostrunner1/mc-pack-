const TBP=Java.loadClass('net.minecraft.core.BlockPos')
const TBC=Java.loadClass('com.simibubi.create.content.kinetics.belt.item.BeltConnectorItem')
const TMC=Java.loadClass('com.simibubi.create.content.kinetics.crafter.MechanicalCrafterBlock')
const TSP=Java.loadClass('net.minecraft.server.level.ServerPlayer'),TGP=Java.loadClass('com.mojang.authlib.GameProfile'),TCL=Java.loadClass('net.minecraft.server.level.ClientInformation'),TFP=Java.loadClass('net.neoforged.neoforge.common.util.FakePlayerFactory'),TUU=Java.loadClass('java.util.UUID')
const TBH=Java.loadClass('net.minecraft.world.phys.BlockHitResult'),TV3=Java.loadClass('net.minecraft.world.phys.Vec3'),TDI=Java.loadClass('net.minecraft.core.Direction'),TIH=Java.loadClass('net.minecraft.world.InteractionHand'),TET=Java.loadClass('net.minecraft.world.entity.EntityType')
function T(s){console.info('[T] '+s)}
function drops(l,x0,x1,z0,z1){var o=[];l.getEntities().forEach(q=>{if(String(q.type)==='minecraft:item'&&q.x>=x0&&q.x<x1&&q.z>=z0&&q.z<z1)o.push(q.item.count+'x'+q.item.id+(String(q.item.id)==='tacz:modern_kinetic_gun'?String(q.item.componentString).split('GunId:')[1]:'')+' @'+q.x.toFixed(1)+','+q.y.toFixed(1))});return o.join(' ; ')}
function mkp(srv,l){var p=new TSP(srv,l,new TGP(TUU.randomUUID(),'Tester'),TCL.createDefault());p.connection=TFP.getMinecraft(l).connection;return p}
ServerEvents.commandRegistry(event=>{
 event.register(event.commands.literal('ecotest').executes(ctx=>{ try{
   var srv=ctx.source.server,l=srv.overworld(),c=s=>srv.runCommandSilent(s)
   c('gamerule doMobSpawning false');c('forceload add -16 -32 32 16')
   srv.scheduleInTicks(60,()=>{try{
     // лента вдоль X
     c('setblock 0 250 0 create:shaft[axis=z]');c('setblock 14 250 0 create:shaft[axis=z]')
     TBC.createBelts(l,new TBP(0,250,0),new TBP(14,250,0))
     c('setblock 0 250 1 create:creative_motor[facing=north]{ScrollValue:48}')
     c('fill 15 248 -2 19 248 2 minecraft:stone')
     var held=[[2,'mcpack:gun_barrel_2',3],[4,'create:precision_mechanism',3],[6,'mcpack:gun_stock_2',3],[8,'minecraft:iron_nugget',3],[12,'mcpack:blueprint_ak47',1]]
     held.forEach(h=>{c('setblock '+h[0]+' 252 0 create:deployer[facing=down,axis_along_first=false]');c('setblock '+h[0]+' 252 1 create:creative_motor[facing=north]{ScrollValue:128}')})
     c('setblock 10 252 0 create:mechanical_press[facing=north]');c('setblock 10 252 1 create:creative_motor[facing=north]{ScrollValue:128}')
     srv.scheduleInTicks(5,()=>{held.forEach(h=>{l.getBlockEntity(new TBP(h[0],252,0)).getPlayer().setItemInHand('main_hand',Item.of(h[1],h[2]))})})
     ;[20,60,100].forEach(t=>srv.scheduleInTicks(t,()=>c('summon item 0.9 251.1 0.5 {Item:{id:"mcpack:receiver_rifle_2",count:1}}')))
     ;[60,200,400,900].forEach(t=>srv.scheduleInTicks(t,()=>T('лента t'+t+': '+drops(l,-6,22,-3,3)+' | руки '+held.map(h=>{var i=l.getBlockEntity(new TBP(h[0],252,0)).getPlayer().getMainHandItem();return i.count+'x'+i.id+(i.damageValue?' износ'+i.damageValue:'')}).join(', '))))
     // крафтеры: коробка винтовки Э2
     var dir={r:TDI.EAST,u:TDI.UP},cells=[[0,1,'r','create:iron_sheet'],[1,1,'r','create:iron_sheet'],[2,1,'r','create:iron_sheet'],[3,1,'r','create:brass_sheet'],[1,0,'u','create:brass_sheet']]
     var pts=['up','right','down','left']
     cells.forEach(q=>{var ok=false;for(var n=0;n<4&&!ok;n++){var pp=new TBP(q[0],250+q[1],-20);c('setblock '+q[0]+' '+(250+q[1])+' -20 minecraft:air');c('setblock '+q[0]+' '+(250+q[1])+' -20 create:mechanical_crafter[facing=north,pointing='+pts[n]+']');ok=TMC.getTargetDirection(l.getBlockState(pp))===dir[q[2]]};if(!ok)T('нет направления '+q)})
     c('setblock -1 251 -20 create:cogwheel[axis=z]');c('setblock -1 251 -19 create:creative_motor[facing=north]{ScrollValue:64}')
     srv.scheduleInTicks(20,()=>{T('крафтер скорость '+l.getBlockEntity(new TBP(1,251,-20)).getSpeed());cells.forEach(q=>{l.getBlockEntity(new TBP(q[0],250+q[1],-20)).getInventory().setStackInSlot(0,Item.of(q[3]))});cells.forEach(q=>l.getBlockEntity(new TBP(q[0],250+q[1],-20)).checkCompletedRecipe(true))})
     srv.scheduleInTicks(400,()=>T('крафтеры выдали: '+drops(l,-10,20,-30,-10)))
     // витрина и площадка для скриншотов
     c('fill -6 248 -26 20 248 8 minecraft:smooth_stone keep')
     var show=[];for(var e=1;e<=4;e++){show.push('receiver_'+W0.classes[e][1]+'_'+e,'gun_barrel_'+e,'gun_stock_'+e,'unfinished_'+W0.classes[e][3>W0.classes[e].length-1?2:3]+'_'+e,'assembled_'+W0.classes[e][3>W0.classes[e].length-1?2:3]+'_'+e,'blueprint_'+['','kar98','ak47','m4a1','ai_awp'][e])}
     c('fill 24 249 -4 24 253 4 minecraft:deepslate_tiles')
     show.forEach((n,i)=>{var y=252-Math.floor(i/6),z=-3+(i%6);c('summon item_frame 23 '+y+' '+z+' {Facing:4b,Fixed:1b,Item:{id:"mcpack:'+n+'",count:1}}')})
     c('setblock 23 249 5 mcpack:buyer');c('setblock 23 249 6 create:brass_block');c('fill 17 248 -6 24 248 8 minecraft:smooth_stone')
     return
     // капитаны
     var p=mkp(srv,l);p.setPos(5,250,-28)
     for(var ep=0;ep<=4;ep++){srv.persistentData.putInt('epoch',ep);var got=0,N=400,wrong=0
       for(var k=0;k<N;k++){var used=ecoCounters(srv,p);used.putInt('blueprintRolls',0);var m=TET.PILLAGER.create(l);m.setPos(25.5,240,-28.5);m.setPatrolLeader(true);l.addFreshEntity(m);m.attack(m.damageSources().playerAttack(p),1000);m.discard()}
       l.getEntities().forEach(q=>{if(String(q.type)==='minecraft:item'&&Math.abs(q.x-25.5)<4&&Math.abs(q.z+28.5)<4){var id=String(q.item.id);if(id.indexOf('mcpack:blueprint_')===0){got+=q.item.count;var g=id.substring(17);W0.guns.forEach(z=>{if(z[2]===g&&z[0]!==ep)wrong++})}q.discard()}})
       T('капитаны Э'+ep+': '+got+'/'+N+' чужая эпоха '+wrong)}
     var u2=ecoCounters(srv,p);u2.putInt('blueprintRolls',5);srv.persistentData.putInt('epoch',2)
     }catch(e){console.error('[T] FAIL '+e+' '+e.stack)}})
 }catch(err){console.error('[T] FAIL '+err)} return 1}))
 // сундуки базы: /basetest вокруг позиции
 event.register(event.commands.literal('basetest').executes(ctx=>{ try{
   var srv=ctx.source.server,l=srv.overworld();srv.persistentData.putInt('epoch',2);var p=mkp(srv,l),pos=ctx.source.position,cx=Math.floor(pos.x())>>4,cz=Math.floor(pos.z())>>4,n=0,bp=0,where=[]
   p.setPos(pos.x(),200,pos.z())
   for(var x=cx-5;x<=cx+5;x++)for(var z=cz-5;z<=cz+5;z++){l.getChunk(x,z).getBlockEntities().values().toArray().forEach(b=>{
     if(typeof b.getLootTable==='function'&&b.getLootTable()&&typeof b.getContainerSize==='function'){n++;var q=b.getBlockPos();p.setPos(q.x+0.5,q.y+1,q.z+0.5)
       var key=bpBaseKey(l,q);p.gameMode.useItemOn(p,l,p.mainHandItem,TIH.MAIN_HAND,new TBH(new TV3(q.x+0.5,q.y+1,q.z+0.5),TDI.UP,q,false));p.closeMenu()
       for(var i=0;i<b.getContainerSize();i++){var id=String(b.getItem(i).id);if(id.indexOf('mcpack:blueprint_')===0){bp++;where.push(id.substring(17)+' в '+key)}}}})}
   T('база: сундуков '+n+', чертежей '+bp+' '+where.join('; ')+' | учтено '+srv.persistentData.getCompound('mcpackBases'))
 }catch(err){console.error('[T] FAIL '+err)} return 1}))
})
const W0=global.mcpackWeapons
