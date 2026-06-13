import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ring from './Ring';
import { SimpleTimer, DONE, RUNNING } from '../types';
import { Theme, FONTS } from '../theme';
import { fmt } from '../utils/format';

interface Props {
  t: SimpleTimer;
  onToggle: (id: number) => void;
  onReset: (id: number) => void;
  onDelete: (id: number) => void;
  onExpand: (id: number) => void;
  th: Theme;
}

export default function SimpleCard({ t, onToggle, onReset, onDelete, onExpand, th }: Props) {
  const done = t.status === DONE;
  const prog = t.totalDuration > 0 ? t.remaining / t.totalDuration : 1;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onExpand(t.id)}
      style={{
        backgroundColor: done ? (th.bg === '#080808' ? '#1A1208' : '#FFF8F0') : th.card,
        borderWidth: 1,
        borderColor: done ? t.color + '55' : th.border,
        borderRadius: 18,
        padding: 14,
        marginBottom: 10,
        overflow: 'hidden',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {/* Ring tap area */}
        <TouchableOpacity
          onPress={() => onToggle(t.id)}
          style={{ position: 'relative', flexShrink: 0 }}
        >
          <Ring progress={prog} color={t.color} pulsing={done} th={th} />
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
            {done ? (
              <Text style={{ fontSize: 20 }}>🔔</Text>
            ) : t.status === RUNNING ? (
              <View
                style={{
                  width: 14,
                  height: 14,
                  flexDirection: 'row',
                  gap: 3,
                  alignItems: 'center',
                }}
              >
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

        {/* Info */}
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <View
              style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: t.color }}
            />
            <Text
              style={{ color: th.textSub, fontSize: 12, fontFamily: FONTS.serif, letterSpacing: 0.4 }}
              numberOfLines={1}
            >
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
              fontSize: done ? 26 : 32,
              fontWeight: '700',
              letterSpacing: -1,
              color: done ? t.color : th.text,
              lineHeight: done ? 30 : 37,
            }}
          >
            {done ? 'FLIP!' : fmt(t.remaining)}
          </Text>
          {t.repeat > 1 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
              {Array.from({ length: t.repeat }).map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: i < t.flipsDone ? t.color : th.ringTrack,
                  }}
                />
              ))}
              <Text style={{ color: th.textMuted, fontSize: 11, marginLeft: 2 }}>
                {t.flipsDone}/{t.repeat} flips
              </Text>
            </View>
          )}
        </View>

        {/* Buttons */}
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
