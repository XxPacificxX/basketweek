import { useState } from 'preact/hooks';
import type { Video } from '../lib/types';

/** Contacts YouTube only after the person chooses to play the video. */
export default function RecipeVideo({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div class="video">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerpolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button onClick={() => setPlaying(true)}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
          </svg>
          <span>
            Play video
            <small>Loads from YouTube, which may collect data about you.</small>
          </span>
        </button>
      )}
      <p>
        <a href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer">
          {video.title}
        </a>{' '}
        by {video.channel}, on YouTube
      </p>
    </div>
  );
}
