import React, { useEffect, useState } from 'react';
import { View, FlatList } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';

export default function GeneratedListScreen({ navigation }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/generated')
      .then(r => r.json())
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  if (items === null) return <ActivityIndicator />;

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Card style={{ marginBottom: 8 }} onPress={() => navigation.navigate('GeneratedDetail', { id: item.id })}>
            <Card.Title title={item.title} subtitle={item.id} />
          </Card>
        )}
      />
    </View>
  );
}
