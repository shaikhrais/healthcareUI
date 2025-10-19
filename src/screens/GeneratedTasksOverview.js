import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { safeRouteName } from '../generated_from_desc/registry';

export default function GeneratedTasksOverview({ navigation }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try{
        // manifest copied to src/generated_from_desc/generated-manifest.json by backend script
        const manifest = require('../generated_from_desc/generated-manifest.json');
        if(mounted) setItems(manifest);
      }catch(e){
        console.warn('Failed to load generated-manifest.json', e);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 12 }}>Generated Tasks Overview</Text>
      {items.map((it) => {
        const route = safeRouteName(it.taskId);
        return (
          <TouchableOpacity
            key={it.taskId}
            style={{ padding: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 8 }}
            onPress={() => navigation.navigate('Generated(desc)')}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>{it.taskId} — {it.title}</Text>
            <Text style={{ color: it.performed ? '#008800' : '#aa0000', marginTop: 6 }}>{it.performed ? 'Performed' : 'Missing artifacts'}</Text>
            <Text style={{ color: 'gray', marginTop: 6 }}>{it.moduleName} • {it.storyPoints} pts</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
