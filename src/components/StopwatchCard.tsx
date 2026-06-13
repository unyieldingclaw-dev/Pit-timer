import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ring from './Ring';
import { StopwatchTimer, RUNNING, PAUSED } from '../types';
import { Theme, FONTS } from '../theme';
import { fmt } from '../utils/format';

interface Props {
  t: StopwatchTimer;
  onToggle: (id: number) => void;
  onReset: (id: number) => void;
  onDelete: (id: number) => void;
  onExpand: (id: number) => void;
  th: Theme;
}

export default function StopwatchCard({ t, onToggle, onReset, onDelete, onExpand, th }: Props) {
  const progress = (t.elapsed % 60) / 60;
  const running = t.status === RUNNING;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onExpand(t.id)}
      style={{
        backgroundColor: th.card,
        borderWidth: 1,
        borderColor: th.border,
        borderRadius: 18,
        padding: 14,
        marginBottom: 10,
        overflow: 'hidden',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <TouchableOpacity
          onPress={() => onToggle(t.id)}
          style={{ position: 'relative', flexShrink: 0 }}
        >
          <Ring progress={progress} color={t.color} th={th} />
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {running ? (
              <View style={{ flexDirection: 'row', gap: 3, alignItems: 'center' }}>
                <View style={{ width: 4, height: 14, backgroundColor: t.color, borderRadius: 1 }} />
                <View style={{ width: 4, height: 14, backgroundColor: t.color, borderRadius: 1 }} />
              </View>
            ) : (
              <View
                style={{
                  width: 0,
                  height: 0,
                  borderTopWidth: 7,
                  borderBottomWidth: 7,
                  borderLeftWidth: 12,
                  borderTopColor: 'transparent',
                  borderBottomColor: 'transparent',
                  borderLeftColor: t.color,
                  marginLeft: 3,
                }}
              />
            )}
          </View>
        </TouchableOpacity>

        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: t.color }} />
            <Text style={{ color: th.textSub, fontSize: 12, fontFamily: FONTS.serif }}>
              {t.name}
            </Text>
            {t.zone ? (
              <View
                style={{
                  backgroundColor: th.cardAlt,
                  borderRadius: 5,
                  paddingHorizontal: 7,
                  paddingVertical: 1,
                  borderWidth: 1,
                  borderColor: th.border,
                }}
              >
                <Text style={{ color: th.textMuted, fontSize: 11 }}>{t.zone}</Text>
              </View>
            ) : null}
          </View>
          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: 32,
              fontWeight: '700',
              letterSpacing: -1,
              color: th.text,
              lineHeight: 37,
            }}
          >
            {fmt(t.elapsed)}
          </Text>
          <Text style={{ color: th.textMuted, fontSize: 11, marginTop: 3, letterSpacing: 0.6 }}>
            STOPWATCH {running ? '· RUNNING' : t.status === PAUSED ? '· PAUSED' : ''}
          </Text>
        </View>

        <View style={{ gap: 6 }}>
          {[
            { fn: () => onReset(t.id), icon: '↺', c: th.textMuted },
            { fn: () => onDelete(t.id), icon: '✕', c: th.textDim },
          ].map(({ fn, icon, c }) => (
            <TouchableOpacity
              key={icon}
              onPress={fn}
              style={{
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: th.borderStrong,
                borderRadius: 8,
                width: 34,
                height: 34,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: c, fontSize: 14 }}>{icon}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}
