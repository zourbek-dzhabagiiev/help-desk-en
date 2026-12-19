const SCROLL_RESUME_MS = 450;
const TOUCH_RESUME_MS = 700;

const backgroundVideo = (): HTMLVideoElement | null => {
  const video = document.querySelector<HTMLVideoElement>('video.bgvideo');
  return video?.src ? video : null;
};

const resume = (video: HTMLVideoElement) => {
  void video.play().catch(() => {});
};

/* Стекло размывает фон на каждом кадре, и играющее видео роняет прокрутку до ~7 кадров/с.
   Поэтому видео стоит на паузе во время прокрутки и в скрытой вкладке. Возвращает функцию отписки. */
export function watchBackgroundVideo(): () => void {
  let resumeTimer: ReturnType<typeof setTimeout> | undefined;

  const hold = (ms: number) => {
    const video = backgroundVideo();
    if (!video) return;
    if (!video.paused) video.pause();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      if (!document.hidden && backgroundVideo() === video) resume(video);
    }, ms);
  };
  const onScroll = () => hold(SCROLL_RESUME_MS);
  const onTouch = () => hold(TOUCH_RESUME_MS);
  const onVisibility = () => {
    const video = backgroundVideo();
    if (!video) return;
    if (document.hidden) video.pause();
    else resume(video);
  };

  addEventListener('scroll', onScroll, { capture: true, passive: true });
  addEventListener('wheel', onScroll, { passive: true });
  addEventListener('touchmove', onTouch, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    clearTimeout(resumeTimer);
    removeEventListener('scroll', onScroll, { capture: true });
    removeEventListener('wheel', onScroll);
    removeEventListener('touchmove', onTouch);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
