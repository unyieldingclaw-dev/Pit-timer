import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Settings } from '../types';
import { Theme, FONTS } from '../theme';
import { SOUNDS, RESET_OPTS } from '../constants/colors';

interface Props {
  visible: boolean;
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
  th: Theme;
}

export default function SettingsSheet({ visible, settings, onChange, onClose, th }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: th.overlay, justifyContent: 'flex-end' }}
      >
        <TouchableOpacity activeOpacity={1}>
          <View
            style={{
              backgroundColor: th.sheet,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              borderTopWidth: 1,
              borderColor: th.sheetBorder,
              maxHeight: '85%',
            }}
          >
            <ScrollView
              contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
              showsVerticalScrollIndicator={false}
            >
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
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <Text style={{ color: th.text, fontSize: 17, fontWeight: '700' }}>Settings</Text>
                <TouchableOpacity
                  onPress={onClose}
                  style={{ backgroundColor: th.cardAlt, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 5 }}
                >
                  <Text style={{ color: th.textSub, fontSize: 15 }}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Main settings section */}
              <View
                style={{
                  backgroundColor: th.settingsSection,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  borderWidth: 1,
                  borderColor: th.border,
                  marginBottom: 16,
                }}
              >
                {/* Appearance */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderColor: th.border,
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={{ color: th.text, fontSize: 15 }}>Appearance</Text>
                    <Text style={{ color: th.textMuted, fontSize: 12, marginTop: 2 }}>
                      Light or dark interface
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      backgroundColor: th.segment,
                      borderRadius: 10,
                      padding: 3,
                      borderWidth: 1,
                      borderColor: th.segmentBorder,
                    }}
                  >
                    {(['dark', 'light'] as const).map((m) => (
                      <TouchableOpacity
                        key={m}
                        onPress={() => onChange({ ...settings, theme: m })}
                        style={{
                          backgroundColor: settings.theme === m ? th.accent : 'transparent',
                          borderRadius: 8,
                          paddingHorizontal: 12,
                          paddingVertical: 5,
                        }}
                      >
                        <Text style={{ color: settings.theme === m ? 'white' : th.textSub, fontSize: 14 }}>
                          {m === 'dark' ? '🌑' : '☀️'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Prevent Auto-Lock */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderColor: th.border,
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={{ color: th.text, fontSize: 15 }}>Prevent Auto-Lock</Text>
                    <Text style={{ color: th.textMuted, fontSize: 12, marginTop: 2 }}>
                      Keep screen on while timers run
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => onChange({ ...settings, autoLock: !settings.autoLock })}
                    style={{
                      width: 48,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: settings.autoLock ? th.accent : th.toggleOff,
                      justifyContent: 'center',
                      paddingHorizontal: 3,
                    }}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: 'white',
                        alignSelf: settings.autoLock ? 'flex-end' : 'flex-start',
                        shadowColor: '#000',
                        shadowOpacity: 0.3,
                        shadowRadius: 2,
                        shadowOffset: { width: 0, height: 1 },
                        elevation: 2,
                      }}
                    />
                  </TouchableOpacity>
                </View>

                {/* Reset Done Timers */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderColor: th.border,
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={{ color: th.text, fontSize: 15 }}>Reset Done Timers</Text>
                    <Text style={{ color: th.textMuted, fontSize: 12, marginTop: 2 }}>
                      Auto-clear finished timers
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {RESET_OPTS.map((o) => (
                      <TouchableOpacity
                        key={o.val}
                        onPress={() => onChange({ ...settings, resetAfter: o.val })}
                        style={{
                          backgroundColor: settings.resetAfter === o.val ? th.accent : th.cardAlt,
                          borderWidth: 1,
                          borderColor: settings.resetAfter === o.val ? th.accent : th.borderStrong,
                          borderRadius: 8,
                          paddingHorizontal: 8,
                          paddingVertical: 5,
                        }}
                      >
                        <Text
                          style={{
                            color: settings.resetAfter === o.val ? 'white' : th.textMuted,
                            fontSize: 11,
                            fontFamily: FONTS.serif,
                          }}
                        >
                          {o.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Default Sound */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 4,
                  }}
                >
                  <Text style={{ color: th.text, fontSize: 15 }}>Default Sound</Text>
                  <View
                    style={{
                      backgroundColor: th.cardAlt,
                      borderWidth: 1,
                      borderColor: th.border,
                      borderRadius: 8,
                      overflow: 'hidden',
                      minWidth: 120,
                    }}
                  >
                    <Picker
                      selectedValue={settings.sound}
                      onValueChange={(v) => onChange({ ...settings, sound: v })}
                      style={{ color: th.text, height: 44 }}
                      dropdownIconColor={th.textMuted}
                    >
                      {SOUNDS.map((s) => (
                        <Picker.Item key={s} label={s} value={s} color={th.text} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>

              {/* Coming next */}
              <View
                style={{
                  backgroundColor: th.settingsSection,
                  borderRadius: 14,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: th.border,
                  marginBottom: 16,
                }}
              >
                <Text style={{ color: th.textMuted, fontSize: 11, letterSpacing: 0.8, marginBottom: 6 }}>
                  NATIVE FEATURES ACTIVE
                </Text>
                {['🔔 Silent mode override', '⏱ Background timers', '🔒 Lock screen countdown'].map((f) => (
                  <Text
                    key={f}
                    style={{
                      color: th.textSub,
                      fontSize: 13,
                      paddingVertical: 5,
                      borderBottomWidth: 1,
                      borderColor: th.border,
                    }}
                  >
                    {f}
                  </Text>
                ))}
              </View>

              {/* About */}
              <View
                style={{
                  padding: 14,
                  backgroundColor: th.settingsSection,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: th.border,
                }}
              >
                <Text style={{ color: th.textMuted, fontSize: 11, letterSpacing: 0.8, marginBottom: 4 }}>
                  ABOUT
                </Text>
                <Text style={{ color: th.textSub, fontSize: 13 }}>Grill Timer · No ads · No subscriptions</Text>
                <Text style={{ color: th.textDim, fontSize: 12, marginTop: 4 }}>Eric's iPhone 16 Pro Max 🔥</Text>
              </View>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
