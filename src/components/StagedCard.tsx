import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ring from './Ring';
import { StagedTimer, DONE, RUNNING, IDLE } from '../types';
import { Theme, FONTS } from '../theme';
import { fmt, fmtShort } from '../utils/format';

interface Props {
  t: StagedTimer;
  onToggle: (id: number) => void;
  onReset: (id: number) => void;
  onDelete: (id: number) => void;
  onExpand: (id: number) => void;
  th: Theme;
}

export default function StagedCard({ t, onToggle, onReset, onDelete, onExpand, th }: Props) {
  const done = t.status === DONE;
  const stage = t.stages[t.currentStage];
  const allDone = done && t.currentStage >= t.stages.length - 1;
  const prog = stage.duration > 0 ? stage.remaining / stage.duration : 1;
  const totalRem = t.stages.reduce(
    (a, s, i) => (i < t.currentStage ? a : a + (i === t.currentStage ? s.remaining : s.duration)),
    0
  );

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onExpand(t.id)}
      style={{
        backgroundColor: done ? (th.bg === '#080808' ? '#0E1A0E' : '#F0FFF4') : th.card,
        borderWidth: 1,
        borderColor: done ? t.color + '55' : th.border,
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
          {/* Name row */}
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

          {/* Stage dots */}
          <View style={{ flexDirection: 'row', gap: 5, marginBottom: 5 }}>
            {t.stages.map((_, i) => (
              <View
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i <= t.currentStage ? t.color : th.ringTrack,
                  opacity: i < t.currentStage ? 0.35 : 1,
                }}
              />
            ))}
          </View>

          <Text style={{ color: t.color, fontSize: 10, letterSpacing: 0.7, marginBottom: 2 }}>
            STAGE {t.currentStage + 1}/{t.stages.length} · {stage.name.toUpperCase()}
          </Text>

          <Text
            style={{
              fontFamily: FONTS.mono,
              fontSize: done ? 22 : 30,
              fontWeight: '700',
              letterSpacing: -1,
              color: done ? t.color : th.text,
              lineHeight: done ? 26 : 35,
            }}
          >
            {done ? (allDone ? 'ALL DONE! 🎉' : stage.name) : fmt(stage.remaining)}
          </Text>

          {done && !allDone && (
            <Text style={{ color: '#FF6B1A', fontSize: 11, marginTop: 2 }}>
              Tap ring → next stage
            </Text>
          )}
          {stage.instruction && !done && (
            <Text
              style={{
                color: th.textMuted,
                fontSize: 11,
                marginTop: 3,
                fontStyle: 'italic',
                fontFamily: FONTS.serif,
              }}
            >
              {stage.instruction}
            </Text>
          )}
          {!done && t.status !== IDLE && totalRem > 0 && (
            <Text style={{ color: th.textDim, fontSize: 11, marginTop: 3 }}>
              {fmtShort(totalRem)} total remaining
            </Text>
          )}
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
