import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Card, Paragraph, ActivityIndicator } from 'react-native-paper';

export default function GeneratedDetailScreen({ route }) {
  const { id } = route.params;
  const [item, setItem] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3001/api/generated/${id}`)
      .then(r => r.json())
      .then(setItem)
      .catch(() => setItem({ error: 'Failed to load' }));
  }, [id]);

  if (!item) return <ActivityIndicator />;

  return (
    <ScrollView style={{ padding: 12 }}>
      <Card>
        <Card.Title title={item.taskId || item._id || id} subtitle={item.title} />
        <Card.Content>
          <Paragraph>{item.description}</Paragraph>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
