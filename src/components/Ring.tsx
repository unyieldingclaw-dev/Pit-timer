import React, { useRef, useEffect } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Theme } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  progress: number;
  color: string;
  size?: number;
  pulsing?: boolean;
  th: Pick<Theme, 'ringTrack'>;
}

export default function Ring({ progress, color, size = 62, pulsing = false, th }: Props) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const targetOffset = circ * (1 - Math.max(0, Math.min(1, progress)));

  const animOffset = useRef(new Animated.Value(targetOffset)).current;

  useEffect(() => {
    Animated.timing(animOffset, {
      toValue: targetOffset,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [targetOffset]);

  return (
    <Svg
      width={size}
      height={size}
      style={{ transform: [{ rotate: '-90deg' }] }}
    >
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={th.ringTrack}
        strokeWidth={5}
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={circ}
        strokeDashoffset={animOffset}
        strokeLinecap="round"
        opacity={pulsing ? 0.5 : 1}
      />
    </Svg>
  );
}
