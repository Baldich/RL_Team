import { useState } from 'react';
import { createPlaylist, deletePlaylist, getPlaylists, removePlaylistVideo, type Playlist } from '../libraryApi';
import { useLibraryList } from '../useLibraryList';
import PlaylistNameForm from './PlaylistNameForm';

export default function PlaylistsPage({ onOpenVideo }: { onOpenVideo: (videoId: number) => void }) {
  const { items, setItems, failed, retry } = useLibraryList(getPlaylists);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);

  async function save(change: (current: Playlist[]) => Promise<Playlist[]>) {
    if (!items || busy) return false;
    setBusy(true);
    setError('');
    try {
      setItems(await change(items));
      return true;
    } catch {
      setError('Unable to update your playlists. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="library-page" aria-labelledby="playlists-title">
      <h1 id="playlists-title">My playlists</h1>
      {failed ? (
        <p role="alert">
          Unable to load playlists.{' '}
          <button type="button" onClick={retry}>
            Retry
          </button>
        </p>
      ) : !items ? (
        <p role="status">Loading playlists...</p>
      ) : (
        <>
          <PlaylistNameForm
            disabled={busy}
            onCreate={(name) => save(async (current) => [await createPlaylist(name), ...current])}
          />
          {error && <p role="alert">{error}</p>}
          {items.length === 0 && <p>No playlists yet. Create one here or save a video while watching.</p>}
          {items.map((playlist) => (
            <article key={playlist.id} className="playlist-card">
              <h2>{playlist.name}</h2>
              {playlist.videos.length === 0 ? (
                <p>This playlist is empty.</p>
              ) : (
                <ol className="library-list">
                  {playlist.videos.map((video) => (
                    <li key={video.id}>
                      <a
                        href={`/videos/${video.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          onOpenVideo(video.id);
                        }}
                      >
                        {video.title}
                      </a>
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Remove ${video.title}`}
                        onClick={() =>
                          void save(async (current) => {
                            const updated = await removePlaylistVideo(playlist.id, video.id);
                            return current.map((item) => (item.id === updated.id ? updated : item));
                          })
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {confirmId === playlist.id ? (
                <div className="library-actions">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void save(async (current) => {
                        await deletePlaylist(playlist.id);
                        setConfirmId(null);
                        return current.filter((item) => item.id !== playlist.id);
                      })
                    }
                  >
                    Confirm delete
                  </button>
                  <button type="button" disabled={busy} onClick={() => setConfirmId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" disabled={busy} onClick={() => setConfirmId(playlist.id)}>
                  Delete playlist
                </button>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  );
}
