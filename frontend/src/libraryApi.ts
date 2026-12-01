import axios from 'axios';
import type { VideoSummary } from './types/video';
import { getEnv } from './utils/Env';

export interface Playlist {
  id: number;
  name: string;
  videos: VideoSummary[];
}

export interface Channel {
  id: number;
  displayName: string;
}

interface SubscriptionState {
  subscribed: boolean;
}

const api = () => getEnv().API_BASE_URL;
const session = { withCredentials: true };

async function writeOptions() {
  const { data } = await axios.get<{ headerName: string; token: string }>(api() + '/auth/csrf', session);
  return { ...session, headers: { [data.headerName]: data.token } };
}

export async function getPlaylists(): Promise<Playlist[]> {
  return (await axios.get<Playlist[]>(api() + '/playlists', session)).data;
}

export async function createPlaylist(name: string, videoId?: number): Promise<Playlist> {
  return (await axios.post<Playlist>(api() + '/playlists', { name, videoId }, await writeOptions())).data;
}

export async function addPlaylistVideo(playlistId: number, videoId: number): Promise<Playlist> {
  return (await axios.put<Playlist>(api() + `/playlists/${playlistId}/videos/${videoId}`, null, await writeOptions()))
    .data;
}

export async function removePlaylistVideo(playlistId: number, videoId: number): Promise<Playlist> {
  return (await axios.delete<Playlist>(api() + `/playlists/${playlistId}/videos/${videoId}`, await writeOptions()))
    .data;
}

export async function deletePlaylist(playlistId: number): Promise<void> {
  await axios.delete(api() + `/playlists/${playlistId}`, await writeOptions());
}

export async function getSubscriptions(): Promise<Channel[]> {
  return (await axios.get<Channel[]>(api() + '/subscriptions', session)).data;
}

export async function getSubscription(channelId: number): Promise<boolean> {
  const { data } = await axios.get<SubscriptionState>(api() + `/subscriptions/${channelId}`, session);
  return data.subscribed;
}

export async function setSubscription(channelId: number, subscribed: boolean): Promise<boolean> {
  const url = api() + `/subscriptions/${channelId}`;
  const options = await writeOptions();
  const { data } = subscribed
    ? await axios.put<SubscriptionState>(url, null, options)
    : await axios.delete<SubscriptionState>(url, options);
  return data.subscribed;
}
