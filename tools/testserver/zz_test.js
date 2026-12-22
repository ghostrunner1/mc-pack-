const TTP=Java.loadClass('net.minecraft.nbt.TagParser')
const TBP=Java.loadClass('net.minecraft.core.BlockPos')
const TCI=Java.loadClass('com.simibubi.create.content.kinetics.crafter.MechanicalCraftingInput')
const TGI=Java.loadClass('com.simibubi.create.content.kinetics.crafter.RecipeGridHandler$GroupedItems')
const TPT=Java.loadClass('net.createmod.catnip.math.Pointing')
const TRT=Java.loadClass('com.simibubi.create.AllRecipeTypes')
function T(s){console.info('[T] '+s)}
function item(srv){ return srv.overworld().getBlockEntity(new TBP(0,100,0)).getHeldItem() }
function run(srv,c,e,gun,cb){
  var W=global.mcpackWeapons,m=WPN_MAT[e],st=WPN_STEPS[c],steps=[]
  for(var b=0;b<st.barrel;b++)steps.push('mcpack:gun_barrel_'+e)
  for(var k=0;k<st.mech;k++)steps.push(m.mech)
  steps.push('mcpack:gun_stock_'+e); if(st.screw)steps.push(m.screw)
  steps.push('PRESS'); steps.push('mcpack:blueprint_'+gun)
  chain(srv,'mcpack:receiver_'+c+'_'+e,steps,c+e+' '+gun,cb)
}
function chain(srv,start,steps,label,cb){
  var c=s=>srv.runCommandSilent(s)
  c('setblock 0 100 0 create:depot'); srv.overworld().getBlockEntity(new TBP(0,100,0)).setHeldItem(Item.of(start))
  var log=[],i=0
  var next=()=>{
    if(i>0){var h=item(srv);var tool='';if(steps[i-1]!=='PRESS'){var d=srv.overworld().getBlockEntity(new TBP(0,102,0)).getPlayer().getMainHandItem();tool=' [в руке '+d.count+'x'+d.id+' dmg'+d.getDamageValue()+']'}
      log.push(h.id+(i===steps.length||steps.length<3?tool:''))}
    c('setblock 0 102 0 air');c('setblock 1 102 0 air')
    if(i>=steps.length){T(label+': '+log.join(' > ')+' | '+item(srv).componentString);cb();return}
    var s=steps[i++]
    if(s==='PRESS')c('setblock 0 102 0 create:mechanical_press[facing=east]')
    else c('setblock 0 102 0 create:deployer[facing=down,axis_along_first=true]')
    c('setblock 1 102 0 create:creative_motor[facing=west]{ScrollValue:256}')
    if(s!=='PRESS')c('setblock 1 102 0 create:creative_motor[facing=west]{ScrollValue:256}')
    if(s!=='PRESS')srv.scheduleInTicks(3,()=>{srv.overworld().getBlockEntity(new TBP(0,102,0)).getPlayer().setItemInHand('main_hand',Item.of(s))})
    srv.scheduleInTicks(70,next)
  }
  next()
}
function one(srv,lvl,c,e){
  var p=WPN_SHAPE[c],g=new TGI(),m=TGI.__javaObject__?0:0
  var L=[]
  for(var y=0;y<p.length;y++)for(var x=0;x<p[y].length;x++){var ch=p[y].charAt(x);if(ch!==' ')L.push('{x:'+x+',y:'+(-y)+',item:{id:"'+(ch==='M'?WPN_MAT[e].main:WPN_MAT[e].second)+'",count:1}}')}
  g=TGI.read(TTP.parseTag('{Grid:['+L.join(',')+']}'),srv.registryAccess());g.calcStats();var inp=TCI.of(g)
  var r=TRT.MECHANICAL_CRAFTING.find(inp,lvl)
  var got=r.isPresent()?String(r.get().id()):'none '+inp.width()+'x'+inp.height()
  return got==='mcpack:weapons/receiver_'+c+'_'+e?'ok':c+e+':'+got
}
ServerEvents.commandRegistry(event=>{
 event.register(event.commands.literal('ecotest').executes(ctx=>{
  try{
   var srv=ctx.source.server;srv.runCommandSilent('forceload add -16 -16 16 16')
   var W=global.mcpackWeapons,lvl=srv.overworld(),ok=0,bad=[]
   for(var e=1;e<=4;e++)for(var i=0;i<W.classes[e].length;i++){ var o=one(srv,lvl,W.classes[e][i],e); if(o==='ok')ok++;else bad.push(o) }
   T('коробки ok='+ok+' bad='+bad)
   var ids=['receiver_smg_2','receiver_mg_3','unfinished_rifle_3','unfinished_mg_4','assembled_sniper_1','gun_barrel_3','blueprint_ak47','blueprint_rpg7','blueprint_db_long'],out=''
   for(var z=0;z<ids.length;z++){var st0=Item.of('mcpack:'+ids[z]);var bl=st0.item.kjs$getItemBuilder?st0.item.kjs$getItemBuilder():st0.item.itemBuilder;out+=ids[z]+' = '+(bl&&bl.displayName?bl.displayName.getString():'?')+' max'+st0.maxDamage+' stack'+st0.maxStackSize+' | '}
   T(out)
   var gd=Java.loadClass('com.tacz.guns.api.item.IGun'),gs=Item.of('tacz:modern_kinetic_gun[minecraft:custom_data={GunId:"tacz:ak47",GunFireMode:"AUTO",GunCurrentAmmoCount:0b}]')
   var ig=gd.getIGunOrNull(gs);T('TaCZ: '+ig.getGunId(gs)+' режим '+ig.getFireMode(gs)+' патроны '+ig.getCurrentAmmoCount(gs)+' уровень '+ig.getLevel(gs))
   var n=0;srv.getRecipeManager().getRecipeIds().forEach(id=>{if(String(id).indexOf('mcpack:weapons/')===0)n++});T('рецептов '+n)
   var q=[['pistol',1,'glock_17'],['rifle',2,'ak47'],['mg',3,'m249'],['launcher',4,'rpg7'],['sniper',4,'ai_awp']],j=0
   var go=()=>{ if(j<q.length){var x=q[j++];run(srv,x[0],x[1],x[2],go)}
     else chain(srv,'minecraft:iron_ingot',['create:mechanical_drill'],'ствол',()=>chain(srv,'minecraft:spruce_planks',['create:copper_sheet'],'приклад1',()=>chain(srv,'mcpack:unfinished_rifle_2',['mcpack:blueprint_ak47'],'чертёж по незавершённой (не должен)',()=>chain(srv,'mcpack:assembled_rifle_2',['mcpack:blueprint_glock_17'],'чужой чертёж (не должен)',()=>T('END'))))) }
   0
  }catch(err){console.error('[T] FAIL '+err)} return 1}))
})
