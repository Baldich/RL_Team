import { getSubscriptions } from '../libraryApi';
import { useLibraryList } from '../useLibraryList';

export default function SubscriptionsPage({ onOpenChannel }: { onOpenChannel: (id: number) => void }) {
  const { items, failed, retry } = useLibraryList(getSubscriptions);

  return (
    <section className="library-page" aria-labelledby="subscriptions-title">
      <h1 id="subscriptions-title">Subscriptions</h1>
      {failed ? (
        <p role="alert">
          Unable to load subscriptions.{' '}
          <button type="button" onClick={retry}>
            Retry
          </button>
        </p>
      ) : !items ? (
        <p role="status">Loading subscriptions...</p>
      ) : items.length === 0 ? (
        <p>Subscribe from a channel's public profile to find it here.</p>
      ) : (
        <ul className="library-list">
          {items.map((channel) => (
            <li key={channel.id}>
              <a
                href={`/users/${channel.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenChannel(channel.id);
                }}
              >
                {channel.displayName || `User ${channel.id}`}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
