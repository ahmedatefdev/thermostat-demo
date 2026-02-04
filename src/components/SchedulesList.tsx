import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRenderCounter } from '../hooks/useRenderCounter';

type ScheduleItem = {
  id: string;
  hour: number;
  enabled: boolean;
};

type ScheduleRowProps = {
  id: string;
  hourLabel: string;
  enabled: boolean;
  onToggle: (id: string) => void;
};

const initialSchedules: ScheduleItem[] = Array.from({ length: 24 }, (_, i) => ({
  id: `schedule-${i}`,
  hour: i,
  enabled: false,
}));

const formatHour = (hour: number) => `${hour.toString().padStart(2, '0')}:00`;

const ScheduleRow = React.memo(
  ({ id, hourLabel, enabled, onToggle }: ScheduleRowProps) => {
    useRenderCounter(`ScheduleRow-${id}`);

    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(1)).current;

    const animatedStyle = useMemo(
      () => ({
        transform: [{ scale }],
        opacity,
      }),
      [scale, opacity]
    );

    const runAnimation = useCallback(() => {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.05,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.8,
            duration: 80,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }, [opacity, scale]);

    const handleToggle = useCallback(() => {
      runAnimation();
      onToggle(id);
    }, [id, onToggle, runAnimation]);

    return (
      <Animated.View
        style={[
          styles.row,
          enabled ? styles.rowEnabled : styles.rowDisabled,
          animatedStyle,
        ]}
      >
        <Text style={styles.hourText}>{hourLabel}</Text>
        <Switch value={enabled} onValueChange={handleToggle} />
      </Animated.View>
    );
  }
);

ScheduleRow.displayName = 'ScheduleRow';

export default function SchedulesList() {
  useRenderCounter('SchedulesList');

  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules);

  const handleToggle = useCallback((id: string) => {
    setSchedules((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ScheduleItem }) => (
      <ScheduleRow
        id={item.id}
        hourLabel={formatHour(item.hour)}
        enabled={item.enabled}
        onToggle={handleToggle}
      />
    ),
    [handleToggle]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schedules</Text>
      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  listContent: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  rowEnabled: {
    backgroundColor: '#bfdbfe',
  },
  rowDisabled: {
    backgroundColor: '#e5e7eb',
  },
  hourText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
});
