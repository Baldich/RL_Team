import { useState, type FormEvent } from 'react';
import { addPlaylistVideo, createPlaylist, getPlaylists, type Playlist } from '../libraryApi';
import { useLibraryList } from '../useLibraryList';
import PlaylistNameForm from './PlaylistNameForm';

export default function SaveToPlaylist({
  videoId,
  authenticated,
  onLogin,
}: {
  videoId: number;
  authenticated: boolean;
  onLogin: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={authenticated ? open : undefined}
        onClick={() => (authenticated ? setOpen((current) => !current) : onLogin())}
      >
        {authenticated ? 'Save to playlist' : 'Log in to save to a playlist'}
      </button>
      {open && authenticated && <PlaylistPicker videoId={videoId} />}
    </div>
  );
}

function PlaylistPicker({ videoId }: { videoId: number }) {
  const { items, setItems, failed, retry } = useLibraryList(getPlaylists);
  const [selectedId, setSelectedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  async function save(request: () => Promise<Playlist>) {
    if (busy) return false;
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const updated = await request();
      setItems((current) => {
        const previous = current ?? [];
        return previous.some((item) => item.id === updated.id)
          ? previous.map((item) => (item.id === updated.id ? updated : item))
          : [updated, ...previous];
      });
      setSelectedId('');
      setMessage(`Saved to ${updated.name}.`);
      return true;
    } catch {
      setError(true);
      setMessage('Unable to save this video. Please try again.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedId) void save(() => addPlaylistVideo(Number(selectedId), videoId));
  }

  if (failed)
    return (
      <p role="alert">
        Unable to load playlists.{' '}
        <button type="button" onClick={retry}>
          Retry
        </button>
      </p>
    );
  if (!items) return <p role="status">Loading playlists...</p>;

  const available = items.filter((playlist) => !playlist.videos.some((video) => video.id === videoId));
  return (
    <div className="playlist-card">
      {message && <p role={error ? 'alert' : 'status'}>{message}</p>}
      {available.length > 0 && (
        <form className="library-form" onSubmit={add}>
          <label>
            Choose a playlist
            <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} disabled={busy}>
              <option value="">Select a playlist</option>
              {available.map((playlist) => (
                <option key={playlist.id} value={playlist.id}>
                  {playlist.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={!selectedId || busy}>
            Add video
          </button>
        </form>
      )}
      <PlaylistNameForm disabled={busy} onCreate={(name) => save(() => createPlaylist(name, videoId))} />
    </div>
  );
}
