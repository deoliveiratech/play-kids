import type { AppData, Player } from '../types';
import { createLocalId } from './ids';
import { supabase } from './supabase';

type SyncResult = { data: AppData; profiles: number; activities: number; drawings: number };
const fail = (error: { message: string } | null) => { if (error) throw new Error(error.message); };
function activityKey(activity: Player['activities'][number]) { return `${activity.date}|${activity.gameId}|${activity.detail}`; }
function drawingKey(drawing: Player['drawings'][number]) { return drawing.date; }
function blobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>typeof reader.result==='string'?resolve(reader.result):reject(new Error('Falha ao ler desenho remoto.'));reader.onerror=()=>reject(new Error('Falha ao ler desenho remoto.'));reader.readAsDataURL(blob);});
}

async function transferFamilyData(localData:AppData,mode:'merge'|'pull'):Promise<SyncResult>{
  const client=supabase;if(!client)throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY antes de sincronizar.');
  const {data:{user},error:authError}=await client.auth.getUser();fail(authError);if(!user)throw new Error('Entre na conta dos responsáveis para sincronizar.');

  const familyResult=await client.from('families').select('id').eq('owner_id',user.id).maybeSingle();fail(familyResult.error);
  let familyId=familyResult.data?.id as string|undefined;
  if(!familyId&&mode==='pull')return {data:localData,profiles:0,activities:0,drawings:0};
  if(!familyId){const created=await client.from('families').insert({owner_id:user.id}).select('id').single();fail(created.error);if(!created.data)throw new Error('Não foi possível criar a conta familiar.');familyId=created.data.id;}

  const [settingsResult,profilesResult]=await Promise.all([
    client.from('family_settings').select('*').eq('family_id',familyId).maybeSingle(),
    client.from('child_profiles').select('*').eq('family_id',familyId),
  ]);fail(settingsResult.error);fail(profilesResult.error);
  const profileRows=(profilesResult.data??[]) as any[];
  const remoteByLocalId=new Map(profileRows.filter(row=>row.local_id).map(row=>[row.local_id,row]));
  const mergedPlayers:Player[]=[];
  for(const player of localData.players){
    const remote=remoteByLocalId.get(player.id);
    mergedPlayers.push(remote&&mode==='pull'?{
      ...player,
      nickname:remote.nickname,
      age:remote.age,
      avatar:remote.avatar,
      theme:remote.theme,
      enabledGames:remote.enabled_games,
      sound:remote.sound_enabled,
      volume:remote.volume,
      voiceURI:remote.voice_uri??undefined,
      activities:[...player.activities],achievements:[...player.achievements],drawings:[...player.drawings],
    }:{...player,id:player.id,activities:[...player.activities],achievements:[...player.achievements],drawings:[...player.drawings]});
    if(remote)remoteByLocalId.delete(player.id);
  }
  for(const remote of remoteByLocalId.values()){
    mergedPlayers.push({id:remote.local_id,nickname:remote.nickname,age:remote.age,avatar:remote.avatar,theme:remote.theme,enabledGames:remote.enabled_games,sound:remote.sound_enabled,volume:remote.volume,voiceURI:remote.voice_uri??undefined,level:1,activities:[],achievements:[],drawings:[]});
  }
  const remoteProfileIds=profileRows.map(row=>row.id);
  const [activitiesResult,achievementsResult,drawingsResult]=remoteProfileIds.length?await Promise.all([
    client.from('activity_events').select('*').in('profile_id',remoteProfileIds),
    client.from('game_achievements').select('*').in('profile_id',remoteProfileIds),
    client.from('child_drawings').select('*').in('profile_id',remoteProfileIds),
  ]):[{data:[],error:null},{data:[],error:null},{data:[],error:null}];
  fail(activitiesResult.error);fail(achievementsResult.error);fail(drawingsResult.error);
  const localIdByRemoteId=new Map(profileRows.map(row=>[row.id,row.local_id]));
  const mergedByLocalId=new Map(mergedPlayers.map(player=>[player.id,player]));
  for(const row of activitiesResult.data??[]){const player=mergedByLocalId.get(localIdByRemoteId.get(row.profile_id));if(player&&!player.activities.some(item=>activityKey(item)===row.local_id)){player.activities.push({gameId:row.game_id,date:row.occurred_at,detail:row.detail});}}
  for(const row of achievementsResult.data??[]){const player=mergedByLocalId.get(localIdByRemoteId.get(row.profile_id));if(player&&!player.achievements.includes(row.game_id))player.achievements.push(row.game_id);}
  for(const row of drawingsResult.data??[]){const player=mergedByLocalId.get(localIdByRemoteId.get(row.profile_id));if(!player)continue;const existingIndex=player.drawings.findIndex(item=>drawingKey(item)===row.local_id);if(existingIndex>=0&&mode==='merge')continue;const file=await client.storage.from('playkids-drawings').download(row.object_path);fail(file.error);if(!file.data)throw new Error('O desenho remoto não retornou conteúdo.');const drawing={date:row.created_at,image:await blobAsDataUrl(file.data)};if(existingIndex>=0)player.drawings[existingIndex]=drawing;else player.drawings.push(drawing);}
  for(const player of mergedPlayers){player.activities=player.activities.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,250);player.achievements=[...new Set(player.achievements)];player.drawings=player.drawings.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,30);}

  const remoteSettings=settingsResult.data;
  const synced:AppData={...localData,players:mergedPlayers,settings:mode==='pull'&&remoteSettings?{...localData.settings,dailyMinutes:remoteSettings.daily_minutes,sessionMinutes:remoteSettings.session_minutes,limitsEnabled:remoteSettings.limits_enabled}:localData.settings};
  if(synced.activePlayerId&&!synced.players.some(player=>player.id===synced.activePlayerId))synced.activePlayerId=null;
  if(mode==='pull')return {data:synced,profiles:profileRows.length,activities:(activitiesResult.data??[]).length,drawings:(drawingsResult.data??[]).length};

  const profilesToSave=mergedPlayers.map(player=>({family_id:familyId,local_id:player.id,nickname:player.nickname,age:player.age,avatar:player.avatar,theme:player.theme,enabled_games:player.enabledGames,sound_enabled:player.sound,volume:player.volume,voice_uri:player.voiceURI??null}));
  if(profilesToSave.length){const saved=await client.from('child_profiles').upsert(profilesToSave,{onConflict:'family_id,local_id'});fail(saved.error);}
  const savedProfiles=await client.from('child_profiles').select('id,local_id').eq('family_id',familyId);fail(savedProfiles.error);
  const remoteIdByLocalId=new Map((savedProfiles.data??[]).map((row:any)=>[row.local_id,row.id]));
  const settings=localData.settings;
  const settingsSave=await client.from('family_settings').upsert({family_id:familyId,daily_minutes:settings.dailyMinutes,session_minutes:settings.sessionMinutes,limits_enabled:settings.limitsEnabled,updated_at:new Date().toISOString()},{onConflict:'family_id'});fail(settingsSave.error);
  const activityRows=mergedPlayers.flatMap(player=>player.activities.map(activity=>({profile_id:remoteIdByLocalId.get(player.id),local_id:activityKey(activity),game_id:activity.gameId,occurred_at:activity.date,detail:activity.detail}))).filter(row=>row.profile_id);
  if(activityRows.length){const saved=await client.from('activity_events').upsert(activityRows,{onConflict:'profile_id,local_id'});fail(saved.error);}
  const achievementRows=mergedPlayers.flatMap(player=>player.achievements.map(game_id=>({profile_id:remoteIdByLocalId.get(player.id),game_id}))).filter(row=>row.profile_id);
  if(achievementRows.length){const saved=await client.from('game_achievements').upsert(achievementRows,{onConflict:'profile_id,game_id'});fail(saved.error);}
  const existingDrawingKeys=new Set((drawingsResult.data??[]).map((row:any)=>`${localIdByRemoteId.get(row.profile_id)}|${row.local_id}`));
  for(const player of mergedPlayers){for(const drawing of player.drawings){const key=`${player.id}|${drawingKey(drawing)}`;if(existingDrawingKeys.has(key))continue;const profileId=remoteIdByLocalId.get(player.id);if(!profileId)continue;const objectPath=`${familyId}/${profileId}/${createLocalId()}.png`;const blobResponse=await fetch(drawing.image);const blob=await blobResponse.blob();const uploaded=await client.storage.from('playkids-drawings').upload(objectPath,blob,{contentType:'image/png',upsert:false});fail(uploaded.error);const metadata=await client.from('child_drawings').insert({profile_id:profileId,local_id:drawingKey(drawing),object_path:objectPath,created_at:drawing.date});fail(metadata.error);existingDrawingKeys.add(key);}}

  return {data:synced,profiles:mergedPlayers.length,activities:activityRows.length,drawings:existingDrawingKeys.size};
}

export function syncFamilyData(localData:AppData):Promise<SyncResult>{return transferFamilyData(localData,'merge');}
export function pullFamilyData(localData:AppData):Promise<SyncResult>{return transferFamilyData(localData,'pull');}
