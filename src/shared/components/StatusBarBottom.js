import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Text, IconButton, Surface } from 'react-native-paper';

// Bottom status bar showing network + API health
export default function StatusBarBottom({ apiBase = 'http://localhost:3001' }) {
  const [online, setOnline] = useState(true);
  const [apiStatus, setApiStatus] = useState({ ok: false, message: 'Unknown' });
  const mounted = useRef(true);

  async function checkApi() {
    try {
      const res = await fetch(`${apiBase}/api/health`, { method: 'GET' });
      if (!mounted.current) return;
      if (!res.ok) {
        const text = await res.text();
        const clean = stripHtml(text);
        setApiStatus({ ok: false, message: `HTTP ${res.status} ${clean}` });
        return;
      }
      let body = null;
      try { body = await res.json(); } catch (e) { /* ignore */ }
      setApiStatus({ ok: true, message: body && body.message ? stripHtml(body.message) : 'API online' });
    } catch (err) {
      if (!mounted.current) return;
      setApiStatus({ ok: false, message: stripHtml(err.message || String(err)) });
    }
  }

  // Utility: remove HTML tags and collapse whitespace; truncate if very long
  function stripHtml(input) {
    if (!input) return '';
    // convert to string
    let s = String(input);
    // remove tags
    s = s.replace(/<[^>]*>/g, '');
    // decode simple HTML entities for common cases
    s = s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    // collapse whitespace
    s = s.replace(/\s+/g, ' ').trim();
    // truncate
    if (s.length > 120) s = s.slice(0, 117) + '...';
    return s;
  }

  useEffect(() => {
    mounted.current = true;

    // Network online/offline (web) fallback
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    if (Platform.OS === 'web') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      setOnline(navigator.onLine);
    } else {
      // Try to use @react-native-community/netinfo if available
      try {
        // dynamic require so bundlers that don't have it won't fail
        // eslint-disable-next-line global-require
        const NetInfo = require('@react-native-community/netinfo');
        const sub = NetInfo.addEventListener((state) => {
          setOnline(!!state.isConnected);
        });
        // fetch initial
        NetInfo.fetch().then((s) => setOnline(!!s.isConnected));
        // cleanup
        return () => {
          mounted.current = false;
          sub && sub();
        };
      } catch (e) {
        // No NetInfo available; assume online
        setOnline(true);
      }
    }

    // periodic API check
    checkApi();
    const id = setInterval(checkApi, 10000);

    return () => {
      mounted.current = false;
      clearInterval(id);
      if (Platform.OS === 'web') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const backgroundColor = !online ? '#bbb' : apiStatus.ok ? '#28a745' : '#dc3545';
  const statusText = !online ? 'Offline' : apiStatus.ok ? apiStatus.message : `API: ${apiStatus.message}`;

  return (
    <Surface style={[styles.container, { backgroundColor }]}>
      <View style={styles.inner}>
        <View style={styles.left}>
          <IconButton icon={online ? 'wifi' : 'wifi-off'} size={20} color="white" />
          <Text style={styles.text}>{statusText}</Text>
        </View>
        <View style={styles.right}>
          <IconButton
            icon="refresh"
            size={20}
            color="white"
            onPress={() => checkApi()}
            accessibilityLabel="Refresh API status"
          />
        </View>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    elevation: 6,
    zIndex: 1000,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    color: 'white',
    marginLeft: 6,
  },
});
