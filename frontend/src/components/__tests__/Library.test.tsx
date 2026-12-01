import { fireEvent, render, screen, within } from '@testing-library/react';
import PlaylistsPage from '../PlaylistsPage';
import SaveToPlaylist from '../SaveToPlaylist';
import SubscribeButton from '../SubscribeButton';
import SubscriptionsPage from '../SubscriptionsPage';
import * as library from '../../libraryApi';

jest.mock('../../libraryApi');
const api = jest.mocked(library);
const video = { id: 8, title: 'Science talk', thumbnailPath: 'science.webp' };
const empty = { id: 2, name: 'Science', videos: [] };
const playlist = { ...empty, videos: [video] };

beforeEach(() => {
  jest.resetAllMocks();
});

describe('PlaylistsPage', () => {
  it('loads videos, opens them, removes entries and confirms deletion', async () => {
    api.getPlaylists.mockResolvedValue([playlist]);
    api.removePlaylistVideo.mockResolvedValue(empty);
    api.deletePlaylist.mockResolvedValue();
    const open = jest.fn();
    render(<PlaylistsPage onOpenVideo={open} />);

    fireEvent.click(await screen.findByRole('link', { name: video.title }));
    expect(open).toHaveBeenCalledWith(8);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Science talk' }));
    expect(await screen.findByText('This playlist is empty.')).toBeInTheDocument();
    expect(api.removePlaylistVideo).toHaveBeenCalledWith(2, 8);
    fireEvent.click(screen.getByRole('button', { name: 'Delete playlist' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(api.deletePlaylist).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete playlist' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(await screen.findByText(/No playlists yet/)).toBeInTheDocument();
  });

  it('retries failed loads and keeps the name when creation fails', async () => {
    api.getPlaylists.mockRejectedValueOnce(new Error()).mockResolvedValue([]);
    api.createPlaylist.mockRejectedValueOnce(new Error()).mockResolvedValue(empty);
    render(<PlaylistsPage onOpenVideo={jest.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    const input = await screen.findByRole('textbox', { name: 'Playlist name' });
    fireEvent.change(input, { target: { value: ' Science ' } });
    const create = screen.getByRole('button', { name: 'Create playlist' });
    fireEvent.click(create);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update your playlists');
    expect(input).toHaveValue(' Science ');
    fireEvent.click(create);
    expect(await screen.findByRole('heading', { name: 'Science' })).toBeInTheDocument();
    expect(api.createPlaylist).toHaveBeenCalledWith('Science');
    expect(input).toHaveValue('');
  });
});

describe('SaveToPlaylist', () => {
  it('saves to an existing playlist and creates a new playlist with the current video', async () => {
    api.getPlaylists.mockResolvedValue([empty]);
    api.addPlaylistVideo.mockResolvedValue(playlist);
    api.createPlaylist.mockResolvedValue({ id: 3, name: 'Favorites', videos: [video] });
    render(<SaveToPlaylist videoId={8} authenticated onLogin={jest.fn()} />);

    expect(api.getPlaylists).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Save to playlist' }));
    const select = await screen.findByRole('combobox', { name: 'Choose a playlist' });
    fireEvent.change(select, { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add video' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Saved to Science.');
    expect(api.addPlaylistVideo).toHaveBeenCalledWith(2, 8);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    const form = within(screen.getByRole('form', { name: 'Create playlist' }));
    fireEvent.change(form.getByRole('textbox'), { target: { value: 'Favorites' } });
    fireEvent.click(form.getByRole('button'));
    expect(await screen.findByText('Saved to Favorites.')).toBeInTheDocument();
    expect(api.createPlaylist).toHaveBeenCalledWith('Favorites', 8);
  });

  it('prompts a visitor to log in', () => {
    const login = jest.fn();
    render(<SaveToPlaylist videoId={8} authenticated={false} onLogin={login} />);
    fireEvent.click(screen.getByRole('button', { name: 'Log in to save to a playlist' }));
    expect(login).toHaveBeenCalledTimes(1);
    expect(api.getPlaylists).not.toHaveBeenCalled();
  });
});

describe('SubscribeButton', () => {
  it('retries a failed load and keeps the saved state until a change succeeds', async () => {
    api.getSubscription.mockRejectedValueOnce(new Error()).mockResolvedValue(false);
    api.setSubscription.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    render(<SubscribeButton channelId={9} authenticated onLogin={jest.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    const subscribe = await screen.findByRole('button', { name: 'Subscribe' });
    fireEvent.click(subscribe);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update subscription');
    expect(subscribe).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(subscribe);
    const unsubscribe = await screen.findByRole('button', { name: 'Unsubscribe' });
    expect(unsubscribe).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(unsubscribe);
    expect(await screen.findByRole('button', { name: 'Subscribe' })).toHaveAttribute('aria-pressed', 'false');
    expect(api.setSubscription).toHaveBeenLastCalledWith(9, false);
  });
});

describe('SubscriptionsPage', () => {
  it('links to subscribed channels using their public names', async () => {
    api.getSubscriptions.mockResolvedValue([
      { id: 9, displayName: 'Creator' },
      { id: 10, displayName: '' },
    ]);
    const open = jest.fn();
    render(<SubscriptionsPage onOpenChannel={open} />);
    fireEvent.click(await screen.findByRole('link', { name: 'Creator' }));
    expect(open).toHaveBeenCalledWith(9);
    expect(screen.getByRole('link', { name: 'User 10' })).toHaveAttribute('href', '/users/10');
  });
});
