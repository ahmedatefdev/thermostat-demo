import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import SchedulesList from './src/components/SchedulesList';
import ThermostatControl from './src/components/ThermostatControl';
import { store, useAppDispatch } from './src/store/store';
import { initializeState } from './src/store/thermostatSlice';

function RootScreen() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(initializeState());
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThermostatControl />
        <SchedulesList />
      </ScrollView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <RootScreen />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
});
