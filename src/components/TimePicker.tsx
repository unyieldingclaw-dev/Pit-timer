import React from 'react';
import { View, Text } from 'react-native';
import DrumPicker from './DrumPicker';
import { Theme, FONTS } from '../theme';
import { HOURS, MINUTES, SECONDS } from '../constants/colors';
import { fmtShort } from '../utils/format';

interface Props {
  hrs: number;
  mins: number;
  secs: number;
  onHrs: (v: number) => void;
  onMins: (v: number) => void;
  onSecs: (v: number) => void;
  th: Theme;
}

export default function TimePicker({ hrs, mins, secs, onHrs, onMins, onSecs, th }: Props) {
  const total = hrs * 3600 + mins * 60 + secs;
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'flex-start',
          backgroundColor: th.input,
          borderRadius: 16,
          padding: 8,
          paddingHorizontal: 4,
          borderWidth: 1,
          borderColor: th.inputBorder,
        }}
      >
        <DrumPicker items={HOURS} selected={hrs} onChange={onHrs} label="HRS" th={th} />
        <Text
          style={{
            color: th.borderStrong,
            fontSize: 22,
            paddingTop: Math.floor(5 / 2) * 46 + 10,
            fontWeight: '300',
          }}
        >
          :
        </Text>
        <DrumPicker items={MINUTES} selected={mins} onChange={onMins} label="MIN" th={th} />
        <Text
          style={{
            color: th.borderStrong,
            fontSize: 22,
            paddingTop: Math.floor(5 / 2) * 46 + 10,
            fontWeight: '300',
          }}
        >
          :
        </Text>
        <DrumPicker items={SECONDS} selected={secs} onChange={onSecs} label="SEC" th={th} />
      </View>
      {total > 0 && (
        <Text
          style={{
            textAlign: 'center',
            color: th.textMuted,
            fontSize: 12,
            marginTop: 8,
            fontFamily: FONTS.serif,
          }}
        >
          {fmtShort(total)}
        </Text>
      )}
    </View>
  );
}
