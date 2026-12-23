import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled().then((on) => (reduceMotion = on));
AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => (reduceMotion = on));

/** Follows a switch between off (0) and on (1) in 200 ms, or at once when the phone asks for less motion. */
export function useProgress(on: boolean, start = on) {
  const [progress] = useState(() => new Animated.Value(start ? 1 : 0));
  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: on ? 1 : 0,
      duration: reduceMotion ? 0 : 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [on, progress]);
  return progress;
}

/** Slides and fades its content in once, from the given distance. */
export function SlideIn({
  x = 0,
  y = 0,
  style,
  children,
}: {
  x?: number;
  y?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const progress = useProgress(true, false);
  const from = (distance: number) => progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return (
    <Animated.View
      style={[style, { opacity: progress, transform: [{ translateX: from(x) }, { translateY: from(y) }] }]}
    >
      {children}
    </Animated.View>
  );
}
