import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, ActivityIndicator, Card } from 'react-native-paper';
import LoadingScreen from '../components/ui/LoadingScreen';

// A small startup gate that checks backend health before rendering the app
export default function StartupCheckScreen({ onReady }) {
  const [checking, setChecking] = useState(true);
  const [status, setStatus] = useState({ ok: false, detail: 'Starting checks...' });

  const apiBase = 'http://localhost:3001';
  const endpoints = ['/api/health', '/health'];

  const fetchWithTimeout = (url, timeout = 5000) => {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timeout')), timeout);
      fetch(url)
        .then((res) => {
          clearTimeout(timer);
          resolve(res);
        })
        .catch((err) => {
          clearTimeout(timer);
          reject(err);
        });
    });
  };

  async function runChecks() {
    setChecking(true);
    setStatus({ ok: false, detail: 'Pinging backend...' });

    for (const ep of endpoints) {
      const url = `${apiBase}${ep}`;
      try {
        const res = await fetchWithTimeout(url, 4000);
        if (!res.ok) {
          const text = await res.text();
          setStatus({ ok: false, detail: `Endpoint ${ep} returned ${res.status}: ${text}` });
          continue;
        }

        // try to parse JSON for helpful message
        let body = null;
        try {
          body = await res.json();
        } catch (e) {
          // not JSON, that's ok
        }

        setStatus({ ok: true, detail: `Backend healthy (${ep})${body && body.message ? ': ' + body.message : ''}` });
        setChecking(false);
        // give a short pause so user sees success then proceed
        setTimeout(() => onReady && onReady(), 500);
        return;
      } catch (err) {
        // try next endpoint
        setStatus({ ok: false, detail: `Failed to reach ${ep}: ${err.message}` });
      }
    }

    setChecking(false);
  }

  useEffect(() => {
    runChecks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="Starting ExpoJane" subtitle="Checking backend & database" />
        <Card.Content>
          <View style={{ marginVertical: 12 }}>
            {checking ? (
              <ActivityIndicator animating size={36} />
            ) : (
              <Text variant="bodyMedium">{status.detail}</Text>
            )}
          </View>
        </Card.Content>
        <Card.Actions style={styles.actions}>
          <Button onPress={runChecks} mode="contained" disabled={checking}>
            Retry
          </Button>
          <Button
            onPress={() => {
              // allow forcing continue if user wants to bypass
              onReady && onReady();
            }}
            disabled={checking}
          >
            Continue anyway
          </Button>
        </Card.Actions>
      </Card>
      <View style={{ height: 20 }} />
      <Text style={styles.hint}>Backend: {apiBase}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  card: {
    width: '100%',
    maxWidth: 720,
  },
  actions: {
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  hint: {
    color: '#666',
    fontSize: 12,
  },
});
