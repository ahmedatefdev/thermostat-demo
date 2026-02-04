import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { forceConflictOnce } from '../api/api';
import {
  flushQueue,
  retryNow,
  setOffline,
  syncSetpoint,
} from '../store/thermostatSlice';
import { useAppDispatch, useAppSelector } from '../store/store';

const MIN_TARGET = 16;
const MAX_TARGET = 30;
const STEP = 1;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export default function ThermostatControl() {
  const dispatch = useAppDispatch();
  const {
    currentTemp,
    targetTemp,
    isOffline,
    pendingQueue,
    lastError,
    isSyncing,
  } = useAppSelector((state) => state.thermostat);

  const hasFailed = pendingQueue.some((command) => command.status === 'failed');
  const queuedCount = pendingQueue.length;

  const handleStep = (delta: number) => {
    const next = clamp(targetTemp + delta, MIN_TARGET, MAX_TARGET);
    if (next === targetTemp) {
      return;
    }
    dispatch(syncSetpoint(next));
  };

  const handleOfflineToggle = (value: boolean) => {
    dispatch(setOffline(value));
    if (!value) {
      dispatch(flushQueue());
    }
  };

  const statusLabel = isSyncing
    ? 'Syncing…'
    : isOffline
    ? 'Offline'
    : 'Online';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline-First Thermostat</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Current Temperature</Text>
        <Text style={styles.value}>{currentTemp}°C</Text>

        <Text style={[styles.label, styles.sectionSpacing]}>Target Setpoint</Text>
        <Text style={styles.value}>{targetTemp}°C</Text>

        <View style={styles.stepperRow}>
          <Pressable
            style={({ pressed }) => [
              styles.stepperButton,
              pressed && styles.pressed,
              targetTemp <= MIN_TARGET && styles.disabled,
            ]}
            disabled={targetTemp <= MIN_TARGET}
            onPress={() => handleStep(-STEP)}
          >
            <Text style={styles.stepperText}>-</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.stepperButton,
              pressed && styles.pressed,
              targetTemp >= MAX_TARGET && styles.disabled,
            ]}
            disabled={targetTemp >= MAX_TARGET}
            onPress={() => handleStep(STEP)}
          >
            <Text style={styles.stepperText}>+</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Offline Mode</Text>
        <Switch value={isOffline} onValueChange={handleOfflineToggle} />
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusText}>{statusLabel}</Text>
        <Text style={styles.statusText}>Queued: {queuedCount}</Text>
      </View>

      {lastError ? <Text style={styles.errorText}>{lastError}</Text> : null}

      {(lastError || hasFailed) && (
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={() => dispatch(retryNow())}
        >
          <Text style={styles.primaryButtonText}>Retry now</Text>
        </Pressable>
      )}

      <Pressable
        style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        onPress={forceConflictOnce}
      >
        <Text style={styles.secondaryButtonText}>Force conflict once</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f7f7f7',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#555',
  },
  value: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 4,
  },
  sectionSpacing: {
    marginTop: 16,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  stepperButton: {
    flex: 1,
    backgroundColor: '#1f2937',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  stepperText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statusText: {
    fontSize: 14,
    color: '#374151',
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#111827',
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    backgroundColor: '#9ca3af',
  },
});
