import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import Ring from './Ring';
import { Timer, DONE } from '../types';
import { Theme, FONTS } from '../theme';
import { fmt } from '../utils/format';

interface Props {
  t: Timer;
  onToggle: (id: number) => void;
  onClose: () => void;
  th: Theme;
}

export default function LargeDisplay({ t, onToggle, onClose, th }: Props) {
  const isStaged = t.type === 'staged';
  const isSW = t.type === 'stopwatch';
  const stage = isStaged ? t.stages[t.currentStage] : null;
  const isDone = t.status === DONE;

  const displayTime = isSW
    ? fmt(t.elapsed)
    : isStaged && stage
    ? fmt(stage.remaining)
    : t.type === 'simple'
    ? fmt(t.remaining)
    : '0:00';

  const progress = isSW
    ? (t.elapsed % 60) / 60
    : isStaged && stage
    ? stage.duration > 0
      ? stage.remaining / stage.duration
      : 1
    : t.type === 'simple' && t.totalDuration > 0
    ? t.remaining / t.totalDuration
    : 1;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: th.largeOverlay,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TouchableOpacity activeOpacity={1} style={{ alignItems: 'center', gap: 24, padding: 40 }}>
          {/* Name + zone */}
          <View style={{ alignItems: 'center' }}>
            <Text
              style={{
                color: t.color,
                fontSize: 13,
                letterSpacing: 1.8,
                marginBottom: 6,
                fontFamily: FONTS.serif,
              }}
            >
              {isSW ? 'STOPWATCH' : isStaged ? `STAGE ${t.currentStage + 1}/${t.stages.length}` : 'TIMER'}
            </Text>
            <Text style={{ color: '#F0EBE3', fontSize: 22, fontWeight: '600' }}>{t.name}</Text>
            {isStaged && stage && (
              <Text style={{ color: '#888', fontSize: 14, marginTop: 4 }}>{stage.name}</Text>
            )}
            {t.zone ? (
              <Text
                style={{ color: t.color, fontSize: 12, marginTop: 4, letterSpacing: 0.8, fontFamily: FONTS.serif }}
              >
                {t.zone}
              </Text>
            ) : null}
          </View>

          {/* Big ring */}
          <TouchableOpacity onPress={() => onToggle(t.id)} style={{ position: 'relative' }}>
            <Ring progress={progress} color={t.color} size={220} pulsing={isDone} th={{ ringTrack: '#1E1E1E' }} />
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isDone ? 36 : 52,
                  fontWeight: '700',
                  color: isDone ? t.color : '#F0EBE3',
                  letterSpacing: -1.5,
                  lineHeight: isDone ? 40 : 58,
                }}
              >
                {isDone && !isSW ? 'FLIP!' : displayTime}
              </Text>
              {!isSW && t.type === 'simple' && t.repeat > 1 && (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {Array.from({ length: t.repeat }).map((_, i) => (
                    <View
                      key={i}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: i < t.flipsDone ? t.color : '#2A2A2A',
                      }}
                    />
                  ))}
                </View>
              )}
            </View>
          </TouchableOpacity>

          {/* Stage dots */}
          {isStaged && (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {t.stages.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: i <= t.currentStage ? t.color : '#2A2A2A',
                    opacity: i < t.currentStage ? 0.4 : 1,
                  }}
                />
              ))}
            </View>
          )}

          {isDone && isStaged && t.currentStage < t.stages.length - 1 && (
            <Text style={{ color: '#FF6B1A', fontSize: 14, textAlign: 'center' }}>
              Tap ring → next stage
            </Text>
          )}
          {isStaged && stage && stage.instruction && !isDone && (
            <Text
              style={{
                color: '#666',
                fontSize: 13,
                fontStyle: 'italic',
                textAlign: 'center',
                fontFamily: FONTS.serif,
              }}
            >
              {stage.instruction}
            </Text>
          )}

          <Text style={{ color: '#444', fontSize: 13, marginTop: 8 }}>Tap outside to close</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
