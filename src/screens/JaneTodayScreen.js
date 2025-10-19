import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function JaneTodayScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetchAppointments();
  }, [currentDate]);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments');
      setAppointments(response.data || []);
    } catch (error) {
      console.log('Error fetching appointments:', error);
    }
  };

  const formatDate = (date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  // Left Sidebar Content (Today's mini schedule)
  const renderLeftSidebar = () => {
    const hours = Array.from({ length: 18 }, (_, i) => i + 6); // 6 AM to 11 PM

    return (
      <View style={styles.sidebar}>
        {/* Today Header */}
        <View style={styles.sidebarHeader}>
          <Text style={styles.todayLabel}>Today</Text>
          <Text style={styles.todayDate}>{formatDate(currentDate)}</Text>
        </View>

        {/* Staff Badge */}
        <View style={styles.staffBadgeContainer}>
          <View style={styles.staffBadge}>
            <Text style={styles.staffInitials}>M.S.</Text>
          </View>
          <View style={styles.staffInfo}>
            <Text style={styles.staffName}>Mohammedrais Shaikh</Text>
            <View style={styles.appointmentCount}>
              <Text style={styles.countText}>0</Text>
            </View>
          </View>
        </View>

        {/* Mini Schedule */}
        <ScrollView style={styles.miniSchedule}>
          {hours.map(hour => {
            const isPM = hour >= 12;
            const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;

            return (
              <View key={hour} style={styles.timeSlotSmall}>
                <Text style={styles.timeTextSmall}>
                  {displayHour}:00 {isPM ? 'PM' : 'AM'}
                </Text>
                <View style={styles.slotLine} />
              </View>
            );
          })}
        </ScrollView>

        {/* Bottom Buttons */}
        <View style={styles.sidebarFooter}>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>☕</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton}>
            <Text style={styles.footerButtonText}>📅</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <JaneLayout
      currentPage="Day"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      {/* Main Content Area */}
      <View style={styles.mainContainer}>
        {/* Date Header */}
        <View style={styles.dateHeader}>
          <Text style={styles.dateTitle}>{format(currentDate, 'MMMM d, yyyy')}</Text>
        </View>

        {/* Empty State / Today's View */}
        <View style={styles.emptyState}>
          <View style={styles.emptyIllustration}>
            <Text style={styles.emptyIcon}>📧</Text>
            <View style={styles.emptyCards}>
              <View style={styles.emptyCard} />
              <View style={styles.emptyCard} />
              <View style={styles.emptyCard} />
            </View>
          </View>
          <Text style={styles.emptyMessage}>
            No appointments scheduled for today
          </Text>
          <Text style={styles.emptySubtext}>
            Your schedule is clear. Add appointments from the Schedule view.
          </Text>
        </View>
      </View>
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  todayLabel: {
    fontSize: 12,
    color: '#FFA500',
    fontWeight: '600',
    marginBottom: 2,
  },
  todayDate: {
    fontSize: 14,
    color: '#FFA500',
    fontWeight: '500',
  },
  staffBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  staffBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  staffInitials: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  staffInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  staffName: {
    fontSize: 14,
    color: JANE_CYAN,
    fontWeight: '500',
  },
  appointmentCount: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  miniSchedule: {
    flex: 1,
  },
  timeSlotSmall: {
    height: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingLeft: 15,
    justifyContent: 'center',
  },
  timeTextSmall: {
    fontSize: 11,
    color: '#888',
  },
  slotLine: {
    position: 'absolute',
    right: 0,
    left: 60,
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  sidebarFooter: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    padding: 8,
    justifyContent: 'space-around',
  },
  footerButton: {
    padding: 8,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
    minWidth: 36,
    alignItems: 'center',
  },
  footerButtonText: {
    fontSize: 13,
    color: '#666',
  },
  mainContainer: {
    flex: 1,
  },
  dateHeader: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dateTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: '#888',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIllustration: {
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 20,
  },
  emptyCards: {
    width: 200,
    gap: 10,
  },
  emptyCard: {
    height: 60,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
