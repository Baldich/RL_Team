import { useEffect, useState } from 'react';
import { getSubscription, setSubscription } from '../libraryApi';

export default function SubscribeButton({
  channelId,
  authenticated,
  onLogin,
}: {
  channelId: number;
  authenticated: boolean;
  onLogin: () => void;
}) {
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    getSubscription(channelId).then(
      (value) => {
        if (active) setSubscribed(value);
      },
      () => {
        if (active) setError('Unable to load subscription.');
      }
    );
    return () => {
      active = false;
    };
  }, [authenticated, channelId, attempt]);

  async function toggle() {
    setSaving(true);
    setError('');
    try {
      setSubscribed(await setSubscription(channelId, !subscribed));
    } catch {
      setError('Unable to update subscription. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!authenticated)
    return (
      <button type="button" onClick={onLogin}>
        Log in to subscribe
      </button>
    );
  if (subscribed === null) {
    return error ? (
      <p role="alert">
        {error}{' '}
        <button
          type="button"
          onClick={() => {
            setError('');
            setAttempt((current) => current + 1);
          }}
        >
          Retry
        </button>
      </p>
    ) : (
      <p role="status">Loading subscription...</p>
    );
  }
  return (
    <div>
      <button type="button" aria-pressed={subscribed} disabled={saving} onClick={() => void toggle()}>
        {subscribed ? 'Unsubscribe' : 'Subscribe'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
