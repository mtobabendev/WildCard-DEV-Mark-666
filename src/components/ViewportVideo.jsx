import { useEffect, useRef, useSyncExternalStore } from 'react';
import { decorativeActivation } from './decorative-activation.js';
import { bindViewportPlayback, bindViewportMetadata } from './viewport-video-playback.js';
import { usePerformance } from './use-performance.js';
import { PROFILES } from './performance-profile.js';
import { decorativeVideoBudget } from './decorative-video-budget.js';
import { getHomeMedia } from './home-performance-media.js';

const MAIN_H264 = 'video/mp4; codecs="avc1.4D401F"';

// Decorative video only. Deliberate user-controlled playback remains independent.
export default function ViewportVideo({
  src, compatibilitySrc, lightweightSrc, compatibilityPoster, fallbackSrc, active = true,
  viewportRef, respectReducedMotion = false, budgeted = false, budgetExempt = false, spinnerProtected = false, onPlaybackFailure, ...props
}) {
  const ref = useRef(null);
  const deviceProfile = usePerformance();
  // A protected orbit retains the same playback policy across adaptive changes.
  const profile = spinnerProtected ? PROFILES.cinematic : deviceProfile;
  const variants = budgeted ? getHomeMedia(src) : {};
  const lightSource = lightweightSrc || variants.lightweightSrc;
  const poster = compatibilityPoster || variants.compatibilityPoster;
  const softwareSrc = variants.softwareSrc;
  // Posters must remain available even if autoplay is blocked or the decoder
  // is released. Only the video source/playback is viewport-budgeted.
  const posterSource = props.poster || poster;
  const interacted = useSyncExternalStore(decorativeActivation.subscribe,decorativeActivation.snapshot,()=>false);
  const waitingForInteraction = profile.name === 'lightweight' && budgeted && Boolean(props.poster || poster) && !interacted;
  useEffect(() => {
    const video = ref.current;
    if (!active || !video || waitingForInteraction) return undefined;
    const candidate = profile.name === 'lightweight'
      ? lightSource || compatibilitySrc : compatibilitySrc || lightSource;
    // The Pi's Chromium can advertise H.264 but still fail to decode it. Keep a low-resolution VP8 alternative.
    const sources = profile.releaseOffscreen
      ? [candidate && video.canPlayType(MAIN_H264) ? candidate : null,
        softwareSrc && video.canPlayType('video/webm; codecs="vp8"') ? softwareSrc : null, src, fallbackSrc].filter(Boolean)
      : [src, fallbackSrc].filter(Boolean);
    const [source, ...fallbacks] = [...new Set(sources)];
    return bindViewportPlayback(video, source, {
      target: viewportRef?.current || video,
      // Featured panels keep priority in Balanced without allocating an extra decoder.
      budget: budgeted && profile.releaseOffscreen ? decorativeVideoBudget : undefined,
      priority: budgetExempt && profile.name === 'balanced' ? 2 : 0,
      motion: budgeted && profile.releaseOffscreen ? window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 480px) and (max-height: 480px)') : respectReducedMotion ? window.matchMedia('(prefers-reduced-motion: reduce)') : undefined,
      releaseOffscreen: profile.releaseOffscreen,
      fallbackSrc: fallbacks,
      onPlaybackFailure,
    });
  }, [active, src, compatibilitySrc, lightSource, softwareSrc, fallbackSrc, viewportRef, respectReducedMotion, budgeted, budgetExempt, profile, onPlaybackFailure, waitingForInteraction]);

  return <video {...props} poster={posterSource}
    ref={ref} muted playsInline controls={false} autoPlay={false} loop={props.loop ?? true} preload="none" />;
}

// Native controls and audio remain available; defer metadata only.
export function ViewportMetadataVideo(props) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    return bindViewportMetadata(ref.current);
  }, []);
  return <video {...props} ref={ref} preload="none" />;
}
