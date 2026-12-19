import { useEffect } from 'react';
import { watchBackgroundVideo } from '@/motion/video-pause';

export function useBackgroundVideoPause(): void {
  useEffect(watchBackgroundVideo, []);
}
