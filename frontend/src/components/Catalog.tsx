import { useState, type FormEvent } from 'react';
import { useAllVideos, type VideoSort } from '../useAllVideos';
import VideoGrid from './VideoGrid';

export default function Catalog({
  onOpenVideo,
  channelId,
}: {
  onOpenVideo: (videoId: number) => void;
  channelId?: number;
}) {
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<VideoSort>('RELEVANCE');
  const { loading, message, value, retry } = useAllVideos(page, query, sort, channelId);
  const pending = loading === 'loading' || loading === 'idle';
  const headingId = channelId ? 'channel-videos-title' : 'catalog-title';

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setQuery(draft.trim());
  }

  return (
    <section className={channelId ? 'catalog channel-catalog' : 'catalog'} aria-labelledby={headingId}>
      <div className="catalog-heading">
        {channelId ? (
          <h2 id={headingId}>Channel videos</h2>
        ) : (
          <>
            <p className="eyebrow">Explore ProTube</p>
            <h1 id={headingId}>Available videos</h1>
            <p>Find your next favorite video.</p>
          </>
        )}
      </div>
      <form className="video-search" aria-label="Search videos" onSubmit={search}>
        <label htmlFor="video-search-query">Search videos</label>
        <input
          id="video-search-query"
          type="search"
          placeholder="Search videos..."
          value={draft}
          maxLength={200}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" disabled={pending}>
          Search
        </button>
        <details className="search-filters">
          <summary>Filters</summary>
          <label className="search-sort">
            Sort by
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as VideoSort);
                setPage(0);
              }}
            >
              <option value="RELEVANCE">Relevance</option>
              <option value="NEWEST">Last added</option>
              <option value="MOST_VIEWED">Most viewed</option>
              <option value="LONGEST">Longest</option>
              <option value="SHORTEST">Shortest</option>
            </select>
          </label>
        </details>
      </form>
      {pending ? (
        <p role="status">Loading...</p>
      ) : loading === 'error' ? (
        <div role="alert">
          <h2>Error</h2>
          <p>{message}</p>
          <button type="button" onClick={retry}>
            Retry
          </button>
        </div>
      ) : value && value.content.length > 0 ? (
        <VideoGrid videos={value.content} onOpenVideo={onOpenVideo} />
      ) : (
        <p>{query ? `No videos found for "${query}".` : 'No videos available.'}</p>
      )}
      <nav aria-label="Video pagination">
        <button type="button" disabled={pending || page === 0} onClick={() => setPage((current) => current - 1)}>
          Previous
        </button>
        <span>
          Page {page + 1} of {Math.max(1, value?.totalPages ?? 0)}
        </span>
        <button
          type="button"
          disabled={pending || loading === 'error' || !value || page + 1 >= value.totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </nav>
    </section>
  );
}
