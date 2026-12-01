import { useState, type FormEvent } from 'react';
import { useAllVideos, type VideoSort } from '../useAllVideos';
import VideoGrid from './VideoGrid';

const emptySearch = { query: '', category: '', tag: '', sort: 'RELEVANCE' as VideoSort };

export default function Catalog({
  onOpenVideo,
  channelId,
}: {
  onOpenVideo: (videoId: number) => void;
  channelId?: number;
}) {
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState(emptySearch);
  const [searchOptions, setSearchOptions] = useState(emptySearch);
  const { query, category, tag, sort } = searchOptions;
  const { loading, message, value, retry } = useAllVideos(page, query, category, tag, sort, channelId);
  const pending = loading === 'loading' || loading === 'idle';
  const headingId = channelId ? 'channel-videos-title' : 'catalog-title';

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(0);
    setSearchOptions({
      query: draft.query.trim(),
      category: draft.category.trim(),
      tag: draft.tag.trim(),
      sort: draft.sort,
    });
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
          value={draft.query}
          maxLength={200}
          onChange={(event) => setDraft({ ...draft, query: event.target.value })}
        />
        <button type="submit" disabled={pending}>
          Search
        </button>
        <details className="search-filters">
          <summary>Filters</summary>
          <div className="search-filter-fields">
            <label>
              Category
              <input
                value={draft.category}
                maxLength={120}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
              />
            </label>
            <label>
              Tag
              <input
                value={draft.tag}
                maxLength={50}
                onChange={(event) => setDraft({ ...draft, tag: event.target.value })}
              />
            </label>
            <label>
              Sort by
              <select
                value={draft.sort}
                onChange={(event) => setDraft({ ...draft, sort: event.target.value as VideoSort })}
              >
                <option value="RELEVANCE">Relevance</option>
                <option value="NEWEST">Latest added</option>
                <option value="MOST_VIEWED">Most viewed</option>
              </select>
            </label>
            <button type="submit" disabled={pending}>
              Apply filters
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(emptySearch);
                setSearchOptions(emptySearch);
                setPage(0);
              }}
            >
              Clear search and filters
            </button>
          </div>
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
        <p>
          {category || tag
            ? 'No videos match these filters.'
            : query
              ? `No videos found for "${query}".`
              : 'No videos available.'}
        </p>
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
