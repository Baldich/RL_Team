import { useState, type FormEvent } from 'react';

export default function PlaylistNameForm({
  onCreate,
  disabled,
}: {
  onCreate: (name: string) => Promise<boolean>;
  disabled: boolean;
}) {
  const [name, setName] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disabled && name.trim() && (await onCreate(name.trim()))) setName('');
  }

  return (
    <form className="library-form" aria-label="Create playlist" onSubmit={submit}>
      <label>
        Playlist name
        <input
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={disabled}
        />
      </label>
      <button type="submit" disabled={disabled || !name.trim()}>
        Create playlist
      </button>
    </form>
  );
}
