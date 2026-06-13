import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import TimePicker from '../components/TimePicker';
import { Timer, SimplePreset, StagedPreset } from '../types';
import { Theme, FONTS } from '../theme';
import { COLORS, SOUNDS } from '../constants/colors';
import { SIMPLE_PRESETS, STAGED_PRESETS } from '../constants/presets';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (t: Timer) => void;
  userSimple: SimplePreset[];
  userStaged: StagedPreset[];
  onSaveSimple: (p: SimplePreset) => void;
  onSaveStaged: (p: StagedPreset) => void;
  th: Theme;
}

type Mode = 'simple' | 'staged' | 'stopwatch';

interface StageInput {
  name: string;
  instruction: string;
  hrs: number;
  mins: number;
  secs: number;
}

export default function AddTimerSheet({
  visible,
  onClose,
  onAdd,
  userSimple,
  userStaged,
  onSaveSimple,
  onSaveStaged,
  th,
}: Props) {
  const [mode, setMode] = useState<Mode>('simple');
  const [name, setName] = useState('');
  const [zone, setZone] = useState('');
  const [hrs, setHrs] = useState(0);
  const [mins, setMins] = useState(3);
  const [secs, setSecs] = useState(0);
  const [flips, setFlips] = useState(2);
  const [colorIdx, setColorIdx] = useState(0);
  const [savePreset, setSavePreset] = useState(false);
  const [stages, setStages] = useState<StageInput[]>([
    { name: 'Stage 1', instruction: '', hrs: 1, mins: 0, secs: 0 },
  ]);

  const reset = () => {
    setMode('simple');
    setName('');
    setZone('');
    setHrs(0);
    setMins(3);
    setSecs(0);
    setFlips(2);
    setColorIdx(0);
    setSavePreset(false);
    setStages([{ name: 'Stage 1', instruction: '', hrs: 1, mins: 0, secs: 0 }]);
  };

  const applySimple = (p: SimplePreset) => {
    setMode('simple');
    setName(p.name);
    setZone(p.zone || '');
    setHrs(Math.floor(p.duration / 3600));
    setMins(Math.floor((p.duration % 3600) / 60));
    setSecs(p.duration % 60);
    setFlips(p.repeat);
  };

  const applyStaged = (p: StagedPreset) => {
    setMode('staged');
    setName(p.name);
    setZone('');
    setStages(
      p.stages.map((s) => ({
        name: s.name,
        instruction: s.instruction || '',
        hrs: Math.floor(s.duration / 3600),
        mins: Math.floor((s.duration % 3600) / 60),
        secs: s.duration % 60,
      }))
    );
  };

  const updateStage = (i: number, field: keyof StageInput, val: string | number) => {
    setStages((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)));
  };

  const submit = () => {
    const color = COLORS[colorIdx];
    if (mode === 'stopwatch') {
      onAdd({
        id: Date.now(),
        type: 'stopwatch',
        name: name.trim() || 'Stopwatch',
        zone: zone.trim(),
        elapsed: 0,
        color,
        status: 'idle',
      });
    } else if (mode === 'simple') {
      const dur = hrs * 3600 + mins * 60 + secs;
      if (dur <= 0) return;
      const t: Timer = {
        id: Date.now(),
        type: 'simple',
        name: name.trim() || 'Timer',
        zone: zone.trim(),
        totalDuration: dur,
        remaining: dur,
        repeat: Math.max(1, flips),
        flipsDone: 0,
        color,
        status: 'idle',
      };
      onAdd(t);
      if (savePreset) {
        onSaveSimple({ name: t.name, zone: t.zone, duration: dur, repeat: flips });
      }
    } else {
      const built = stages
        .map((s) => {
          const dur = s.hrs * 3600 + s.mins * 60 + s.secs;
          return { name: s.name || 'Stage', instruction: s.instruction, duration: dur, remaining: dur };
        })
        .filter((s) => s.duration > 0);
      if (!built.length) return;
      const t: Timer = {
        id: Date.now(),
        type: 'staged',
        name: name.trim() || 'Cook',
        zone: zone.trim(),
        stages: built,
        currentStage: 0,
        color,
        status: 'idle',
      };
      onAdd(t);
      if (savePreset) {
        onSaveStaged({ name: t.name, stages: built.map((s) => ({ ...s })) });
      }
    }
    reset();
    onClose();
  };

  const inputStyle = {
    backgroundColor: th.input,
    borderWidth: 1,
    borderColor: th.inputBorder,
    borderRadius: 10,
    color: th.text,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: FONTS.serif,
  };

  const allSimplePresets = [...SIMPLE_PRESETS, ...userSimple];
  const allStagedPresets = [...STAGED_PRESETS, ...userStaged];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: th.overlay, justifyContent: 'flex-end' }}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity activeOpacity={1}>
            <View
              style={{
                backgroundColor: th.sheet,
                borderTopLeftRadius: 22,
                borderTopRightRadius: 22,
                borderTopWidth: 1,
                borderColor: th.sheetBorder,
                maxHeight: '92%',
              }}
            >
              <ScrollView
                contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
              >
                {/* Handle */}
                <View
                  style={{
                    width: 36,
                    height: 4,
                    backgroundColor: th.handle,
                    borderRadius: 2,
                    alignSelf: 'center',
                    marginBottom: 16,
                  }}
                />
                {/* Header */}
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ color: th.text, fontSize: 17, fontWeight: '700' }}>New Timer</Text>
                  <TouchableOpacity
                    onPress={() => { reset(); onClose(); }}
                    style={{
                      backgroundColor: th.cardAlt,
                      borderRadius: 8,
                      paddingHorizontal: 11,
                      paddingVertical: 5,
                    }}
                  >
                    <Text style={{ color: th.textSub, fontSize: 15 }}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Mode toggle */}
                <View
                  style={{
                    flexDirection: 'row',
                    backgroundColor: th.segment,
                    borderRadius: 12,
                    padding: 3,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: th.segmentBorder,
                  }}
                >
                  {(['simple', 'staged', 'stopwatch'] as Mode[]).map((m) => (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setMode(m)}
                      style={{
                        flex: 1,
                        backgroundColor: mode === m ? th.accent : 'transparent',
                        borderRadius: 10,
                        paddingVertical: 8,
                        paddingHorizontal: 4,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: mode === m ? 'white' : th.textSub,
                          fontSize: 12,
                          fontFamily: FONTS.serif,
                        }}
                      >
                        {m === 'stopwatch' ? '⏱ Stopwatch' : m.charAt(0).toUpperCase() + m.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Presets */}
                {mode === 'simple' && allSimplePresets.length > 0 && (
                  <View style={{ marginBottom: 14 }}>
                    <Text style={{ color: th.textMuted, fontSize: 10, letterSpacing: 1, marginBottom: 8 }}>
                      PRESETS
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                      {allSimplePresets.map((p, i) => (
                        <TouchableOpacity
                          key={i}
                          onPress={() => applySimple(p)}
                          style={{
                            backgroundColor: th.presetBtn,
                            borderWidth: 1,
                            borderColor: th.presetBorder,
                            borderRadius: 20,
                            paddingHorizontal: 14,
                            paddingVertical: 6,
                          }}
                        >
                          <Text style={{ color: th.accent, fontSize: 12, fontFamily: FONTS.serif }}>
                            {p.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
                {mode === 'staged' && allStagedPresets.length > 0 && (
                  <View style={{ marginBottom: 14 }}>
                    <Text style={{ color: th.textMuted, fontSize: 10, letterSpacing: 1, marginBottom: 8 }}>
                      PRESETS
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                      {allStagedPresets.map((p, i) => (
                        <TouchableOpacity
                          key={i}
                          onPress={() => applyStaged(p)}
                          style={{
                            backgroundColor: th.presetBtn,
                            borderWidth: 1,
                            borderColor: th.presetBorder,
                            borderRadius: 20,
                            paddingHorizontal: 14,
                            paddingVertical: 6,
                          }}
                        >
                          <Text style={{ color: th.accent, fontSize: 12, fontFamily: FONTS.serif }}>
                            {p.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {/* Inputs */}
                <View style={{ gap: 12 }}>
                  <TextInput
                    placeholder={
                      mode === 'stopwatch'
                        ? 'Stopwatch name (e.g. Total Cook Time)'
                        : mode === 'simple'
                        ? 'Name (e.g. Burger)'
                        : 'Cook name (e.g. 3-2-1 Ribs)'
                    }
                    placeholderTextColor={th.textMuted}
                    value={name}
                    onChangeText={setName}
                    style={inputStyle}
                  />
                  <TextInput
                    placeholder="Grill zone (optional)"
                    placeholderTextColor={th.textMuted}
                    value={zone}
                    onChangeText={setZone}
                    style={inputStyle}
                  />

                  {mode === 'stopwatch' && (
                    <View
                      style={{
                        backgroundColor: th.cardAlt,
                        borderRadius: 12,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: th.border,
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 40 }}>⏱</Text>
                      <Text style={{ color: th.textSub, fontSize: 13, marginTop: 8 }}>
                        Counts up from 0:00 — tap play to start
                      </Text>
                    </View>
                  )}

                  {mode === 'simple' && (
                    <>
                      <TimePicker
                        hrs={hrs}
                        mins={mins}
                        secs={secs}
                        onHrs={setHrs}
                        onMins={setMins}
                        onSecs={setSecs}
                        th={th}
                      />
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingHorizontal: 14,
                          paddingVertical: 10,
                          backgroundColor: th.cardAlt,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: th.border,
                        }}
                      >
                        <View>
                          <Text style={{ color: th.textMuted, fontSize: 11, letterSpacing: 0.8, marginBottom: 3 }}>
                            FLIPS
                          </Text>
                          <Text style={{ color: th.textSub, fontSize: 11 }}>How many times to flip</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                          <TouchableOpacity
                            onPress={() => setFlips(Math.max(1, flips - 1))}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 18,
                              backgroundColor: th.cardAlt,
                              borderWidth: 1,
                              borderColor: th.borderStrong,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Text style={{ color: th.textSub, fontSize: 18 }}>−</Text>
                          </TouchableOpacity>
                          <Text
                            style={{
                              color: th.text,
                              fontSize: 22,
                              fontFamily: FONTS.mono,
                              fontWeight: '700',
                              minWidth: 28,
                              textAlign: 'center',
                            }}
                          >
                            {flips}
                          </Text>
                          <TouchableOpacity
                            onPress={() => setFlips(Math.min(20, flips + 1))}
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 18,
                              backgroundColor: th.cardAlt,
                              borderWidth: 1,
                              borderColor: th.borderStrong,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Text style={{ color: th.textSub, fontSize: 18 }}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </>
                  )}

                  {mode === 'staged' && (
                    <View>
                      <Text style={{ color: th.textMuted, fontSize: 10, letterSpacing: 1, marginBottom: 10 }}>
                        STAGES
                      </Text>
                      {stages.map((s, i) => (
                        <View
                          key={i}
                          style={{
                            backgroundColor: th.cardAlt,
                            borderWidth: 1,
                            borderColor: th.borderStrong,
                            borderRadius: 14,
                            padding: 14,
                            marginBottom: 10,
                          }}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 10,
                            }}
                          >
                            <Text style={{ color: COLORS[colorIdx], fontSize: 11, letterSpacing: 0.8 }}>
                              STAGE {i + 1}
                            </Text>
                            {stages.length > 1 && (
                              <TouchableOpacity
                                onPress={() => setStages((p) => p.filter((_, idx) => idx !== i))}
                              >
                                <Text style={{ color: th.textMuted, fontSize: 13 }}>✕</Text>
                              </TouchableOpacity>
                            )}
                          </View>
                          <TextInput
                            placeholder="Stage name"
                            placeholderTextColor={th.textMuted}
                            value={s.name}
                            onChangeText={(v) => updateStage(i, 'name', v)}
                            style={{ ...inputStyle, marginBottom: 8, fontSize: 14 }}
                          />
                          <TextInput
                            placeholder="Instruction (optional)"
                            placeholderTextColor={th.textMuted}
                            value={s.instruction}
                            onChangeText={(v) => updateStage(i, 'instruction', v)}
                            style={{ ...inputStyle, marginBottom: 10, fontSize: 13, color: th.textSub }}
                          />
                          <TimePicker
                            hrs={s.hrs}
                            mins={s.mins}
                            secs={s.secs}
                            onHrs={(v) => updateStage(i, 'hrs', v)}
                            onMins={(v) => updateStage(i, 'mins', v)}
                            onSecs={(v) => updateStage(i, 'secs', v)}
                            th={th}
                          />
                        </View>
                      ))}
                      <TouchableOpacity
                        onPress={() =>
                          setStages((p) => [
                            ...p,
                            { name: `Stage ${p.length + 1}`, instruction: '', hrs: 0, mins: 30, secs: 0 },
                          ])
                        }
                        style={{
                          borderWidth: 1,
                          borderColor: th.inputBorder,
                          borderStyle: 'dashed',
                          borderRadius: 10,
                          paddingVertical: 10,
                          alignItems: 'center',
                        }}
                      >
                        <Text style={{ color: th.textMuted, fontSize: 13, fontFamily: FONTS.serif }}>
                          + Add Stage
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Color picker */}
                  <View>
                    <Text style={{ color: th.textMuted, fontSize: 10, letterSpacing: 1, marginBottom: 8 }}>
                      COLOR
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      {COLORS.map((c, i) => (
                        <TouchableOpacity
                          key={i}
                          onPress={() => setColorIdx(i)}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: c,
                            borderWidth: colorIdx === i ? 2.5 : 0,
                            borderColor: colorIdx === i ? th.text : 'transparent',
                          }}
                        />
                      ))}
                    </View>
                  </View>

                  {/* Save preset */}
                  {mode !== 'stopwatch' && (
                    <TouchableOpacity
                      onPress={() => setSavePreset((v) => !v)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                        backgroundColor: th.cardAlt,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: th.border,
                      }}
                    >
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 5,
                          backgroundColor: savePreset ? th.accent : th.borderStrong,
                          borderWidth: 1,
                          borderColor: savePreset ? th.accent : th.textMuted,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {savePreset && <Text style={{ color: 'white', fontSize: 13 }}>✓</Text>}
                      </View>
                      <Text style={{ color: th.textSub, fontSize: 13 }}>Save as preset</Text>
                    </TouchableOpacity>
                  )}

                  {/* Add button */}
                  <TouchableOpacity
                    onPress={submit}
                    style={{
                      backgroundColor: th.accent,
                      borderRadius: 13,
                      paddingVertical: 15,
                      alignItems: 'center',
                      marginTop: 4,
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 16, fontWeight: '700', fontFamily: FONTS.serif }}>
                      Add Timer
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}
