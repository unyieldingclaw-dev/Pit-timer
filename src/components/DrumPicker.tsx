import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Animated, PanResponder } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Theme, FONTS } from '../theme';
import { pad } from '../utils/format';

const ITEM_H = 46;
const VISIBLE = 5;
const CENTER = Math.floor(VISIBLE / 2);

interface Props {
  items: number[];
  selected: number;
  onChange: (val: number) => void;
  label: string;
  th: Theme;
}

const getTranslateY = (idx: number) => CENTER * ITEM_H - idx * ITEM_H;

export default function DrumPicker({ items, selected, onChange, label, th }: Props) {
  const selIdx = items.indexOf(selected);
  const selIdxRef = useRef(selIdx);
  selIdxRef.current = selIdx;

  const animY = useRef(new Animated.Value(getTranslateY(selIdx))).current;
  const dragStartIdx = useRef(0);
  const isDragging = useRef(false);
  const [virtualIdx, setVirtualIdx] = useState<number>(selIdx);

  useEffect(() => {
    if (!isDragging.current) {
      setVirtualIdx(selIdx);
      Animated.timing(animY, {
        toValue: getTranslateY(selIdx),
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [selIdx]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 3,
      onPanResponderGrant: () => {
        isDragging.current = true;
        dragStartIdx.current = selIdxRef.current;
        animY.stopAnimation();
      },
      onPanResponderMove: (_, g) => {
        const newY = getTranslateY(dragStartIdx.current) + g.dy;
        animY.setValue(newY);
        setVirtualIdx(dragStartIdx.current - g.dy / ITEM_H);
      },
      onPanResponderRelease: (_, g) => {
        isDragging.current = false;
        const clamped = Math.max(
          0,
          Math.min(items.length - 1, Math.round(dragStartIdx.current - g.dy / ITEM_H))
        );
        setVirtualIdx(clamped);
        Animated.timing(animY, {
          toValue: getTranslateY(clamped),
          duration: 200,
          useNativeDriver: true,
        }).start();
        if (clamped !== selIdxRef.current) {
          onChange(items[clamped]);
        }
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        const idx = selIdxRef.current;
        setVirtualIdx(idx);
        Animated.timing(animY, {
          toValue: getTranslateY(idx),
          duration: 200,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  return (
    <View style={{ alignItems: 'center', width: 80 }}>
      <View
        style={{ height: VISIBLE * ITEM_H, overflow: 'hidden', width: '100%' }}
        {...panResponder.panHandlers}
      >
        {/* Highlight bar */}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: CENTER * ITEM_H,
            left: 4,
            right: 4,
            height: ITEM_H,
            backgroundColor: th.drumHighlight,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: th.drumBorder,
          }}
        />
        <Animated.View style={{ transform: [{ translateY: animY }] }}>
          {items.map((item, i) => {
            const dist = Math.abs(i - virtualIdx);
            const opacity =
              dist < 0.6 ? 1 : dist < 1.5 ? 0.4 : dist < 2.5 ? 0.18 : 0.07;
            const isCenter = dist < 0.6;
            return (
              <View
                key={i}
                style={{ height: ITEM_H, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text
                  style={{
                    fontSize: isCenter ? 26 : 18,
                    fontWeight: isCenter ? '700' : '400',
                    fontFamily: FONTS.mono,
                    color: th.text,
                    opacity,
                  }}
                >
                  {pad(item)}
                </Text>
              </View>
            );
          })}
        </Animated.View>
        {/* Top fade */}
        <LinearGradient
          colors={[th.fadePrimary, 'transparent']}
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: CENTER * ITEM_H }}
        />
        {/* Bottom fade */}
        <LinearGradient
          colors={['transparent', th.fadePrimary]}
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: CENTER * ITEM_H,
          }}
        />
      </View>
      <Text
        style={{
          color: th.textMuted,
          fontSize: 10,
          letterSpacing: 1.2,
          marginTop: 5,
          fontFamily: FONTS.serif,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
