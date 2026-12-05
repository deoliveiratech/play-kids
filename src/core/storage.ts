import { openDB } from 'idb';
import type { AppData } from '../types';
const defaults: AppData = { version: 1, players: [
  { id: 'junior', nickname: 'Kids Junior', age: 3, avatar: '🐰', theme: 'peach', enabledGames: ['shapes', 'animals', 'coloring'], sound: true, volume: 65, level: 1, activities: [], achievements: [], drawings: [] },
  { id: 'explorer', nickname: 'Kids Explorer', age: 8, avatar: '🦊', theme: 'sky', enabledGames: ['math', 'maze', 'robot', 'knowledge', 'flags', 'cities'], sound: true, volume: 65, level: 1, activities: [], achievements: [], drawings: [] },
], activePlayerId: null, settings: { dailyMinutes: 60, sessionMinutes: 30, limitsEnabled: false, gameCatalogVersion: 2 } };
const dbPromise = openDB('playkids', 2, { upgrade(db, oldVersion) { if (oldVersion < 1) db.createObjectStore('state'); if (oldVersion < 2) db.createObjectStore('control'); } });
export async function readData(): Promise<AppData> { try { const db = await dbPromise; const stored = await db.get('state', 'app'); if (!stored) return defaults; const catalogVersion=stored.settings?.gameCatalogVersion??0; const needsGeographyMigration=catalogVersion<1; const needsFlagsCitiesMigration=catalogVersion<2; const migrated = { ...stored, settings: { ...stored.settings, gameCatalogVersion: 2 }, players: stored.players.map((player: AppData['players'][number]) => ({ ...player, enabledGames: player.age>=7 ? [...new Set([...player.enabledGames,...(needsGeographyMigration?['knowledge' as const]:[]),...(needsFlagsCitiesMigration?['flags' as const,'cities' as const]:[])])] : player.enabledGames, volume: player.volume ?? 65, drawings: player.drawings ?? [] })) } as AppData; await db.put('state', migrated, 'app'); return migrated; } catch { return defaults; } }
export async function writeData(data: AppData) { try { const db = await dbPromise; await db.put('state', data, 'app'); } catch { /* IndexedDB unavailable: keep this session usable. */ } }
type ActiveLease = { owner: string; expiresAt: number };
export type TimeClaim = { allowed: boolean; seconds: number; reason?: 'daily-limit' | 'another-tab' };
export async function readDailyUsage(day: string): Promise<number> { try { const db=await dbPromise; return (await db.get('control',`usage:${day}`))??0; } catch { return 0; } }
export async function claimActiveSession(day: string, owner: string, dailyLimitSeconds: number, now = Date.now()): Promise<TimeClaim> {
  const db=await dbPromise;const tx=db.transaction('control','readwrite');const usageKey=`usage:${day}`;const used=(await tx.store.get(usageKey))??0;const lease=await tx.store.get('active-session') as ActiveLease|undefined;
  if(used>=dailyLimitSeconds){await tx.done;return {allowed:false,seconds:used,reason:'daily-limit'};}
  if(lease&&lease.owner!==owner&&lease.expiresAt>now){await tx.done;return {allowed:false,seconds:used,reason:'another-tab'};}
  await tx.store.put({owner,expiresAt:now+15000} satisfies ActiveLease,'active-session');await tx.done;return {allowed:true,seconds:used};
}
export async function recordActiveSecond(day: string, owner: string, dailyLimitSeconds: number, now = Date.now()): Promise<TimeClaim> {
  const db=await dbPromise;const tx=db.transaction('control','readwrite');const usageKey=`usage:${day}`;const used=(await tx.store.get(usageKey))??0;const lease=await tx.store.get('active-session') as ActiveLease|undefined;
  if(!lease||lease.owner!==owner){await tx.done;return {allowed:false,seconds:used,reason:'another-tab'};}
  if(used>=dailyLimitSeconds){await tx.store.delete('active-session');await tx.done;return {allowed:false,seconds:used,reason:'daily-limit'};}
  const next=used+1;await tx.store.put(next,usageKey);await tx.store.put({owner,expiresAt:now+15000} satisfies ActiveLease,'active-session');await tx.done;return {allowed:true,seconds:next};
}
export async function releaseActiveSession(owner: string) { try { const db=await dbPromise;const tx=db.transaction('control','readwrite');const lease=await tx.store.get('active-session') as ActiveLease|undefined;if(lease?.owner===owner)await tx.store.delete('active-session');await tx.done; } catch { /* The lease expires automatically if storage is unavailable. */ } }
export async function clearLocalDatabase() { try { const db=await dbPromise;const tx=db.transaction(['state','control'],'readwrite');await Promise.all([tx.objectStore('state').clear(),tx.objectStore('control').clear()]);await tx.done; } catch { /* App state can still be reset for this session. */ } }
export const initialData = defaults;
