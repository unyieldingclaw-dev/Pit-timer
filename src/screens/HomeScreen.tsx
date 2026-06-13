import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import SimpleCard from '../components/SimpleCard';
import StagedCard from '../components/StagedCard';
import StopwatchCard from '../components/StopwatchCard';
import LargeDisplay from '../components/LargeDisplay';
import AddTimerSheet from './AddTimerSheet';
import SettingsSheet from './SettingsSheet';
import { useTimers } from '../hooks/useTimers';
import { useBackgroundTimer } from '../hooks/useBackgroundTimer';
import { DARK, LIGHT } from '../theme';
import { Settings, SimplePreset, StagedPreset, RUNNING, Timer } from '../types';
import { saveSettings, loadSettings, saveSimplePresets, loadSimplePresets, saveStagedPresets, loadStagedPresets } from '../utils/storage';
import { scheduleAlarmNotification } from '../hooks/useBackgroundTimer';

const DEFAULT_SETTINGS: Settings = {
  autoLock: true,
  resetAfter: 5,
  sound: 'Beeps',
  theme: 'dark',
};

export default function HomeScreen() {
  const [filter, setFilter] = useState<'all' | 'active'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [userSimple, setUserSimple] = useState<SimplePreset[]>([]);
  const [userStaged, setUserStaged] = useState<StagedPreset[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [notifIds, setNotifIds] = useState<Record<number, string>>({});

  const { timers, onToggle, onReset, onDelete, onAdd } = useTimers();
  useBackgroundTimer(timers);

  const systemScheme = useColorScheme();
  const th = settings.theme === 'dark' ? DARK : LIGHT;

  // Load persisted settings and presets
  useEffect(() => {
    loadSettings().then((s) => { if (s) setSettings(s); });
    loadSimplePresets().then((p) => setUserSimple(p as SimplePreset[]));
    loadStagedPresets().then((p) => setUserStaged(p as StagedPreset[]));
  }, []);

  // Persist settings on change
  useEffect(() => { saveSettings(settings); }, [settings]);

  // Keep awake when timers are running
  useEffect(() => {
    const hasRunning = timers.some((t) => t.status === RUNNING);
    if (settings.autoLock && hasRunning) {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }
  }, [timers, settings.autoLock]);

  // Schedule alarm notifications when timers start
  useEffect(() => {
    timers.forEach((t) => {
      if (t.status !== RUNNING) return;
      if (notifIds[t.id]) return; // already scheduled
      let delay = 0;
      if (t.type === 'simple') delay = t.remaining;
      else if (t.type === 'staged') delay = t.stages[t.currentStage].remaining;
      if (delay > 0) {
        scheduleAlarmNotification(t.id, t.name, delay).then((nid) => {
          setNotifIds((prev) => ({ ...prev, [t.id]: nid }));
        });
      }
    });
  }, [timers]);

  // Auto-reset done timers
  useEffect(() => {
    if (!settings.resetAfter) return;
    const id = setInterval(() => {
      // Auto-clear is handled in useTimers — placeholder for resetAfter integration
    }, settings.resetAfter * 60 * 1000);
    return () => clearInterval(id);
  }, [settings.resetAfter]);

  const handleSaveSimple = useCallback((p: SimplePreset) => {
    setUserSimple((prev) => {
      const updated = [...prev.filter((x) => x.name !== p.name), p];
      saveSimplePresets(updated);
      return updated;
    });
  }, []);

  const handleSaveStaged = useCallback((p: StagedPreset) => {
    setUserStaged((prev) => {
      const updated = [...prev.filter((x) => x.name !== p.name), p];
      saveStagedPresets(updated);
      return updated;
    });
  }, []);

  const active = timers.filter((t) => t.status !== 'idle');
  const visible = filter === 'active' ? active : timers;
  const expandedTimer = timers.find((t) => t.id === expandedId);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: th.bg }}>
      <StatusBar style={settings.theme === 'dark' ? 'light' : 'dark'} />

      {/* Ambient glow */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          width: 340,
          height: 220,
          marginLeft: -170,
          backgroundColor: '#FF6B1A0F',
          borderRadius: 170,
        }}
      />

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
          <View>
            <Text style={{ color: th.accent, fontSize: 10, letterSpacing: 1.8, marginBottom: 4, fontFamily: 'Georgia' }}>
              GRILL TIMER
            </Text>
            <Text style={{ color: th.text, fontSize: 28, fontWeight: '700', lineHeight: 32 }}>
              {timers.length === 0 ? 'Ready' : `${timers.length} Timer${timers.length !== 1 ? 's' : ''}`}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              onPress={() => setShowSettings(true)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: th.card,
                borderWidth: 1,
                borderColor: th.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 17 }}>⚙️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowAdd(true)}
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: th.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: 'white', fontSize: 26, lineHeight: 30 }}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter tabs */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: th.segment,
            borderRadius: 22,
            padding: 3,
            gap: 2,
            borderWidth: 1,
            borderColor: th.segmentBorder,
            alignSelf: 'flex-start',
          }}
        >
          {(['all', 'active'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={{
                backgroundColor: filter === f ? th.accent : 'transparent',
                borderRadius: 18,
                paddingHorizontal: 20,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{
                  color: filter === f ? 'white' : th.textSub,
                  fontSize: 13,
                  fontFamily: 'Georgia',
                }}
              >
                {f === 'all' ? 'All' : `Active${active.length > 0 ? ` · ${active.length}` : ''}`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Timer list */}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {visible.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 80 }}>
            <Text style={{ fontSize: 52, marginBottom: 14 }}>🔥</Text>
            <Text style={{ fontSize: 15, color: th.textDim }}>
              {filter === 'active' ? 'No active timers' : 'Tap + to add a timer'}
            </Text>
          </View>
        ) : (
          visible.map((t) => {
            const props = { key: t.id, t, onToggle, onReset, onDelete, onExpand: setExpandedId, th };
            if (t.type === 'staged') return <StagedCard {...props} t={t} />;
            if (t.type === 'stopwatch') return <StopwatchCard {...props} t={t} />;
            return <SimpleCard {...props} t={t} />;
          })
        )}
      </ScrollView>

      {/* Sheets */}
      <AddTimerSheet
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={onAdd}
        userSimple={userSimple}
        userStaged={userStaged}
        onSaveSimple={handleSaveSimple}
        onSaveStaged={handleSaveStaged}
        th={th}
      />
      <SettingsSheet
        visible={showSettings}
        settings={settings}
        onChange={setSettings}
        onClose={() => setShowSettings(false)}
        th={th}
      />

      {/* Large display */}
      {expandedTimer && (
        <LargeDisplay
          t={expandedTimer}
          onToggle={onToggle}
          onClose={() => setExpandedId(null)}
          th={th}
        />
      )}
    </SafeAreaView>
  );
}
