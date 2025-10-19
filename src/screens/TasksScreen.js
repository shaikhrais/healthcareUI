import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Platform
} from 'react-native';
import { Text, Card, Checkbox, Chip, ActivityIndicator } from 'react-native-paper';
import { getTasks, updateTask } from '../services/api';
import { format } from 'date-fns';
import { spacing } from '../theme';

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const isTV = Platform.isTV;

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await getTasks({ status: ['todo', 'in-progress'] });
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (taskId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'completed' ? 'todo' : 'completed';
      await updateTask(taskId, { status: newStatus });
      loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#dc3545';
      case 'high': return '#ffc107';
      case 'medium': return '#17a2b8';
      case 'low': return '#28a745';
      default: return '#999';
    }
  };

  const renderTask = ({ item }) => (
    <Card style={[styles.taskCard, isTV && styles.taskCardTV]}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <Checkbox
            status={item.status === 'completed' ? 'checked' : 'unchecked'}
            onPress={() => toggleTask(item._id, item.status)}
          />

          <View style={styles.taskContent}>
            <Text style={[
              styles.taskTitle,
              isTV && styles.taskTitleTV,
              item.status === 'completed' && styles.completedText
            ]}>
              {item.title}
            </Text>

            {item.description && (
              <Text style={[styles.taskDescription, isTV && styles.taskDescriptionTV]}>
                {item.description}
              </Text>
            )}

            <View style={styles.taskMeta}>
              <Chip
                mode="flat"
                style={[styles.priorityChip, { backgroundColor: getPriorityColor(item.priority) + '20' }]}
                textStyle={[styles.priorityText, isTV && styles.priorityTextTV, { color: getPriorityColor(item.priority) }]}
              >
                {item.priority}
              </Chip>

              {item.dueDate && (
                <Text style={[styles.dueDate, isTV && styles.dueDateTV]}>
                  Due: {format(new Date(item.dueDate), 'MMM d, yyyy')}
                </Text>
              )}
            </View>

            {item.assignedTo && (
              <Text style={[styles.assigned, isTV && styles.assignedTV]}>
                Assigned to: {item.assignedTo.firstName} {item.assignedTo.lastName}
              </Text>
            )}
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, isTV && styles.headerTV]}>
        <Text style={[styles.headerTitle, isTV && styles.headerTitleTV]}>Tasks</Text>
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={() => (
          <Text style={[styles.emptyText, isTV && styles.emptyTextTV]}>
            No tasks found
          </Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTV: {
    padding: spacing.xl,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitleTV: {
    fontSize: 36,
  },
  list: {
    padding: spacing.lg,
  },
  taskCard: {
    marginBottom: spacing.md,
  },
  taskCardTV: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  taskHeader: {
    flexDirection: 'row',
  },
  taskContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  taskTitleTV: {
    fontSize: 24,
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: spacing.sm,
  },
  taskDescriptionTV: {
    fontSize: 20,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priorityTextTV: {
    fontSize: 18,
  },
  dueDate: {
    fontSize: 12,
    color: '#666',
  },
  dueDateTV: {
    fontSize: 18,
  },
  assigned: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  assignedTV: {
    fontSize: 18,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: spacing.xl,
  },
  emptyTextTV: {
    fontSize: 24,
  },
});
