import React, { useContext } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Platform
} from 'react-native';
import { Text, List, Switch, Button, Divider, Avatar } from 'react-native-paper';
import { AuthContext } from '../context/AuthContext';
import { spacing } from '../theme';

export default function SettingsScreen() {
  const { user, logout } = useContext(AuthContext);
  const [emailNotif, setEmailNotif] = React.useState(true);
  const [pushNotif, setPushNotif] = React.useState(true);
  const isTV = Platform.isTV;

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, isTV && styles.headerTV]}>
        <Avatar.Text
          size={isTV ? 120 : 80}
          label={`${user?.firstName[0]}${user?.lastName[0]}`}
          style={styles.avatar}
        />

        <Text style={[styles.name, isTV && styles.nameTV]}>
          {user?.firstName} {user?.lastName}
        </Text>

        <Text style={[styles.email, isTV && styles.emailTV]}>
          {user?.email}
        </Text>

        <Text style={[styles.role, isTV && styles.roleTV]}>
          {user?.role?.toUpperCase()}
        </Text>
      </View>

      <List.Section>
        <List.Subheader style={isTV && styles.subheaderTV}>Notifications</List.Subheader>

        <List.Item
          title="Email Notifications"
          titleStyle={isTV && styles.listTitleTV}
          description="Receive updates via email"
          descriptionStyle={isTV && styles.listDescTV}
          left={props => <List.Icon {...props} icon="email" />}
          right={() => (
            <Switch
              value={emailNotif}
              onValueChange={setEmailNotif}
              color="#667eea"
            />
          )}
        />

        <List.Item
          title="Push Notifications"
          titleStyle={isTV && styles.listTitleTV}
          description="Receive app notifications"
          descriptionStyle={isTV && styles.listDescTV}
          left={props => <List.Icon {...props} icon="bell" />}
          right={() => (
            <Switch
              value={pushNotif}
              onValueChange={setPushNotif}
              color="#667eea"
            />
          )}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader style={isTV && styles.subheaderTV}>Account</List.Subheader>

        <List.Item
          title="Change Password"
          titleStyle={isTV && styles.listTitleTV}
          left={props => <List.Icon {...props} icon="lock" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
        />

        <List.Item
          title="Privacy Settings"
          titleStyle={isTV && styles.listTitleTV}
          left={props => <List.Icon {...props} icon="shield-account" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
        />
      </List.Section>

      <Divider />

      <View style={[styles.logoutContainer, isTV && styles.logoutContainerTV]}>
        <Button
          mode="contained"
          onPress={logout}
          style={styles.logoutButton}
          contentStyle={[styles.logoutButtonContent, isTV && styles.logoutButtonContentTV]}
          buttonColor="#dc3545"
        >
          Sign Out
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: spacing.xl,
    alignItems: 'center',
  },
  headerTV: {
    padding: spacing.xxl,
  },
  avatar: {
    backgroundColor: '#667eea',
    marginBottom: spacing.md,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  nameTV: {
    fontSize: 36,
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: spacing.xs,
  },
  emailTV: {
    fontSize: 24,
  },
  role: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  roleTV: {
    fontSize: 20,
  },
  subheaderTV: {
    fontSize: 24,
  },
  listTitleTV: {
    fontSize: 22,
  },
  listDescTV: {
    fontSize: 18,
  },
  logoutContainer: {
    padding: spacing.lg,
  },
  logoutContainerTV: {
    padding: spacing.xl,
  },
  logoutButton: {
    marginTop: spacing.md,
  },
  logoutButtonContent: {
    paddingVertical: spacing.sm,
  },
  logoutButtonContentTV: {
    paddingVertical: spacing.lg,
  },
});
