import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import MasterLayout from '../layouts/MasterLayout';
import SCHEDULE_SETTINGS, { getTimeSlots, formatTime } from '../config/scheduleSettings';
import staffDataJson from '../data/staffData.json';

const { colors, appointmentTypes } = SCHEDULE_SETTINGS;
const { staff: allStaff, appointments: allAppointments } = staffDataJson;
const defaultStaff = allStaff[0];

export default function SchedulePage() {
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);
  const [viewMode, setViewMode] = useState('week');
  const [showBookingSidebar, setShowBookingSidebar] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [draggedAppointment, setDraggedAppointment] = useState(null);
  const [tempAppointmentId, setTempAppointmentId] = useState(null);
  const [appointmentChanged, setAppointmentChanged] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [visibleDays, setVisibleDays] = useState([true, true, true, true, true, true, true]); // Mon-Sun
  const [showWeekdays, setShowWeekdays] = useState(true);
  const [showWeekend, setShowWeekend] = useState(true);
  const [visibleStaff, setVisibleStaff] = useState(() => {
    const initial = {};
    allStaff.forEach(staff => {
      initial[staff.id] = true;
    });
    return initial;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(2025, 9, 7));
  const currentDate = new Date(2025, 9, 7);
  const currentHour = 14;
  const currentMinute = 0;
  const timeSlots = getTimeSlots();

  const [appointments, setAppointments] = useState([
    { id: 1, dayIndex: 0, timeIndex: 12, duration: 5, patient: 'Test Patient', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
    { id: 2, dayIndex: 1, timeIndex: 12, duration: 5, patient: 'Sarah Johnson', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
    { id: 3, dayIndex: 1, timeIndex: 24, duration: 5, patient: 'Mike Davis', type: appointmentTypes[3].name, color: appointmentTypes[3].color, status: 'scheduled' },
    { id: 4, dayIndex: 2, timeIndex: 16, duration: 5, patient: 'Emily Chen', type: appointmentTypes[2].name, color: appointmentTypes[2].color, status: 'scheduled' },
    { id: 5, dayIndex: 2, timeIndex: 28, duration: 5, patient: 'David Wilson', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
    { id: 6, dayIndex: 2, timeIndex: 40, duration: 4, patient: 'Lisa Anderson', type: appointmentTypes[1].name, color: appointmentTypes[1].color, status: 'scheduled' },
    { id: 7, dayIndex: 3, timeIndex: 12, duration: 5, patient: 'James Brown', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
    { id: 8, dayIndex: 3, timeIndex: 32, duration: 5, patient: 'Maria Garcia', type: appointmentTypes[2].name, color: appointmentTypes[2].color, status: 'scheduled' },
    { id: 9, dayIndex: 4, timeIndex: 20, duration: 5, patient: 'Robert Taylor', type: appointmentTypes[1].name, color: appointmentTypes[1].color, status: 'scheduled' },
    { id: 10, dayIndex: 4, timeIndex: 36, duration: 4, patient: 'Jennifer Lee', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
    { id: 11, dayIndex: 5, timeIndex: 16, duration: 5, patient: 'William Martinez', type: appointmentTypes[3].name, color: appointmentTypes[3].color, status: 'scheduled' },
    { id: 12, dayIndex: 5, timeIndex: 28, duration: 5, patient: 'Amanda White', type: appointmentTypes[2].name, color: appointmentTypes[2].color, status: 'scheduled' },
    { id: 13, dayIndex: 5, timeIndex: 40, duration: 4, patient: 'Christopher Moore', type: appointmentTypes[0].name, color: appointmentTypes[0].color, status: 'scheduled' },
  ]);

  // ESC key handler to cancel draft appointments
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && tempAppointmentId && !appointmentChanged) {
        setAppointments(prev => prev.filter(apt => apt.id !== tempAppointmentId));
        setTempAppointmentId(null);
        setShowBookingSidebar(false);
        setAppointmentChanged(false);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [tempAppointmentId, appointmentChanged]);

  const toggleAll = () => {
    const allVisible = visibleDays.every(v => v);
    const newShow = !allVisible;
    setVisibleDays(visibleDays.map(() => newShow));
    setShowWeekdays(newShow);
    setShowWeekend(newShow);
  };

  const toggleWeekdays = () => {
    const newShow = !showWeekdays;
    setShowWeekdays(newShow);
    setVisibleDays(prev => prev.map((visible, idx) => idx >= 1 && idx <= 5 ? newShow : visible)); // Mon-Fri (indices 1-5)
  };

  const toggleWeekend = () => {
    const newShow = !showWeekend;
    setShowWeekend(newShow);
    setVisibleDays(prev => prev.map((visible, idx) => idx === 0 || idx === 6 ? newShow : visible)); // Sun-Sat (indices 0, 6)
  };

  const toggleDay = (dayIndex) => {
    setVisibleDays(prev => {
      const newVisible = [...prev];
      newVisible[dayIndex] = !newVisible[dayIndex];

      // Update weekdays/weekend state (Sun=0, Mon=1...Fri=5, Sat=6)
      const weekdaysVisible = newVisible.slice(1, 6).every(v => v); // Mon-Fri
      const weekendVisible = newVisible[0] && newVisible[6]; // Sun & Sat
      setShowWeekdays(weekdaysVisible);
      setShowWeekend(weekendVisible);

      return newVisible;
    });
  };

  const toggleStaff = (staffId) => {
    setVisibleStaff(prev => ({ ...prev, [staffId]: !prev[staffId] }));
  };

  const getWeekDays = () => {
    const days = [];
    // Get the start of the week (Sunday) for the selected date
    const start = new Date(selectedDate);
    const dayOfWeek = start.getDay(); // 0 = Sunday, 1 = Monday, etc.
    start.setDate(start.getDate() - dayOfWeek); // Go back to Sunday

    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      days.push(date);
    }
    return days;
  };

  useEffect(() => {
    if (scrollViewRef.current) {
      const currentSlotIndex = timeSlots.findIndex(slot => slot.hour === currentHour && slot.minute === currentMinute);
      if (currentSlotIndex >= 0) {
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({ y: Math.max(0, currentSlotIndex * 20 - 300), animated: true });
        }, 100);
      }
    }
  }, []);

  const formatDate = (date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const isToday = date.getDate() === currentDate.getDate() && date.getMonth() === currentDate.getMonth();
    const isPast = date < currentDate && !isToday;
    return { dayName: days[date.getDay()], monthDay: `${months[date.getMonth()]} ${date.getDate()}`, fullDate: `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`, isToday, isPast };
  };

  const convertAppointments = () => {
    return allAppointments.map(apt => {
      const timeIndex = (apt.startHour - 6) * 4 + (apt.startMinute / 15);
      const durationSlots = Math.ceil(apt.duration / 15);
      const appointmentType = appointmentTypes.find(t => t.name === apt.appointmentType) || appointmentTypes[0];

      return {
        id: apt.id,
        staffId: apt.staffId,
        dayIndex: apt.dayOfWeek,
        timeIndex,
        duration: durationSlots,
        patient: apt.patientName,
        type: apt.appointmentType,
        color: appointmentType.color,
        status: apt.status,
        notes: apt.notes
      };
    });
  };

  const convertedAppointments = convertAppointments();

  const getAppointmentCount = (dayIndex, staffId) =>
    convertedAppointments.filter(apt => apt.dayIndex === dayIndex && apt.staffId === staffId).length;

  const getStaffShiftForDay = (staffId, dayOfWeek) => {
    const staff = allStaff.find(s => s.id === staffId);
    return staff?.shifts.find(shift => shift.dayOfWeek === dayOfWeek);
  };

  const isInShift = (staffId, dayOfWeek, hour, minute) => {
    const shift = getStaffShiftForDay(staffId, dayOfWeek);
    if (!shift) return false;

    const currentMinutes = hour * 60 + minute;
    const shiftStart = shift.startHour * 60 + shift.startMinute;
    const shiftEnd = shift.endHour * 60 + shift.endMinute;

    for (const breakPeriod of shift.breaks || []) {
      const breakStart = breakPeriod.startHour * 60 + breakPeriod.startMinute;
      const breakEnd = breakPeriod.endHour * 60 + breakPeriod.endMinute;
      if (currentMinutes >= breakStart && currentMinutes < breakEnd) {
        return 'break';
      }
    }

    return currentMinutes >= shiftStart && currentMinutes < shiftEnd ? 'shift' : false;
  };

  const handleSlotClick = (dayIndex, timeIndex, slot, staffId) => {
    if (draggedAppointment) return;

    // Delete existing draft appointment if unchanged
    if (tempAppointmentId && !appointmentChanged) {
      setAppointments(prev => prev.filter(apt => apt.id !== tempAppointmentId));
    }

    const weekDays = getWeekDays();
    const selectedDate = weekDays[dayIndex];
    const formatted = formatDate(selectedDate);

    // Create temporary empty appointment
    const newId = Math.max(...appointments.map(a => a.id), 0) + 1;
    const newAppointment = {
      id: newId,
      dayIndex,
      timeIndex,
      duration: 4,
      patient: '',
      type: appointmentTypes[0].name,
      color: appointmentTypes[0].color,
      status: 'draft',
      staffId: staffId || selectedStaffId || defaultStaff.id
    };

    setAppointments(prev => [...prev, newAppointment]);
    setTempAppointmentId(newId);
    setAppointmentChanged(false);
    setSelectedSlot({ date: selectedDate, dateString: formatted.fullDate, time: slot.time, hour: slot.hour, dayIndex, timeIndex });
    setSelectedAppointment(newAppointment);
    setShowBookingSidebar(true);
  };

  const handleCloseSidebar = () => {
    // Auto-delete temp appointment if unchanged
    if (tempAppointmentId && !appointmentChanged) {
      setAppointments(prev => prev.filter(apt => apt.id !== tempAppointmentId));
      setTempAppointmentId(null);
    }
    setShowBookingSidebar(false);
    setAppointmentChanged(false);
  };

  const handleAppointmentClick = (appointment) => {
    if (draggedAppointment) return;
    setSelectedAppointment(appointment);
    setSelectedSlot(null);
    setShowBookingSidebar(true);
  };

  const handleDropOnCell = (dayIndex, timeIndex) => {
    if (draggedAppointment) {
      setAppointments(prev => prev.map(apt => apt.id === draggedAppointment.id ? { ...apt, dayIndex, timeIndex } : apt));
      setDraggedAppointment(null);
    }
  };

  const handleDeleteAppointment = () => {
    if (selectedAppointment) {
      setAppointments(prev => prev.filter(apt => apt.id !== selectedAppointment.id));
      setShowBookingSidebar(false);
      setSelectedAppointment(null);
    }
  };

  const handleMarkArrived = () => {
    if (selectedAppointment) {
      setAppointments(prev => prev.map(apt => apt.id === selectedAppointment.id ? { ...apt, status: 'arrived' } : apt));
      setSelectedAppointment({ ...selectedAppointment, status: 'arrived' });
      setAppointmentChanged(true);
    }
  };

  const handleCancelAppointment = () => {
    if (selectedAppointment) {
      setAppointments(prev => prev.map(apt => apt.id === selectedAppointment.id ? { ...apt, status: 'cancelled' } : apt));
      setSelectedAppointment({ ...selectedAppointment, status: 'cancelled' });
      setAppointmentChanged(true);
    }
  };

  const handleCancelWithCharge = () => {
    if (selectedAppointment) {
      setAppointments(prev => prev.map(apt => apt.id === selectedAppointment.id ? { ...apt, status: 'cancelled_charged' } : apt));
      setSelectedAppointment({ ...selectedAppointment, status: 'cancelled_charged' });
      setAppointmentChanged(true);
    }
  };

  const renderBookingSidebar = () => {
    if (selectedAppointment && selectedAppointment.status !== 'draft') {
      return (
        <View style={styles.bookingSidebar}>
          <View style={styles.bookingHeader}>
            <Text style={styles.bookingTitle}>Appointment Details</Text>
            <TouchableOpacity onPress={handleCloseSidebar} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.bookingContent}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Patient</Text>
              <Text style={styles.patientName}>{selectedAppointment.patient}</Text>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Treatment</Text>
              <View style={styles.treatmentBadge}>
                <View style={[styles.treatmentColorSmall, { backgroundColor: selectedAppointment.color }]} />
                <Text style={styles.treatmentText}>{selectedAppointment.type}</Text>
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Time</Text>
              <Text style={styles.infoText}>{timeSlots[selectedAppointment.timeIndex]?.time}</Text>
              <Text style={styles.durationText}>Duration: {selectedAppointment.duration * 15} min</Text>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Status</Text>
              <View style={[styles.statusBadge, styles[`status_${selectedAppointment.status}`]]}>
                <Text style={styles.statusText}>
                  {selectedAppointment.status === 'arrived' ? 'Arrived' : selectedAppointment.status === 'cancelled' ? 'Cancelled' : selectedAppointment.status === 'cancelled_charged' ? 'Cancelled (Charged)' : 'Scheduled'}
                </Text>
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Actions</Text>
              {selectedAppointment.status === 'scheduled' && (
                <>
                  <TouchableOpacity style={styles.actionButton} onPress={handleMarkArrived}>
                    <Text style={styles.actionButtonText}>✓ Mark as Arrived</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionButton, styles.cancelButton]} onPress={handleCancelAppointment}>
                    <Text style={styles.actionButtonText}>✕ Cancel Appointment</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionButton, styles.warningButton]} onPress={handleCancelWithCharge}>
                    <Text style={styles.actionButtonText}>$ Cancel with Charge</Text>
                  </TouchableOpacity>
                </>
              )}
              <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={handleDeleteAppointment}>
                <Text style={styles.actionButtonText}>🗑 Delete Appointment</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Move Appointment</Text>
              <Text style={styles.helpText}>Hold and drag the appointment on the calendar to move it</Text>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notes</Text>
              <TextInput style={styles.notesInput} placeholder="Add notes..." placeholderTextColor="#999" multiline />
            </View>
          </ScrollView>
        </View>
      );
    }

    return (
      <View style={styles.bookingSidebar}>
        <View style={styles.bookingHeader}>
          <Text style={styles.bookingTitle}>New Appointment</Text>
          <TouchableOpacity onPress={handleCloseSidebar} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.bookingContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Booking Info</Text>
            <TouchableOpacity style={styles.bookButton} onPress={() => setAppointmentChanged(true)}>
              <Text style={styles.bookButtonText}>Book Appointment</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Treatment</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setAppointmentChanged(true)}>
              <Text style={styles.dropdownPlaceholder}>Select a treatment...</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Patient</Text>
            <TouchableOpacity style={styles.newPatientButton} onPress={() => setAppointmentChanged(true)}>
              <Text style={styles.newPatientButtonText}>New Patient</Text>
            </TouchableOpacity>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Add Patient..."
                placeholderTextColor="#999"
                onChangeText={() => setAppointmentChanged(true)}
              />
            </View>
            <Text style={styles.emptyText}>No patient selected...</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Time</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setAppointmentChanged(true)}>
              <Text style={styles.dropdownText}>{selectedSlot ? selectedSlot.time : '1:30 PM'}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
            <Text style={styles.dateTimeText}>{selectedSlot ? `${selectedSlot.dateString} ${selectedSlot.time} - ${formatTime(selectedSlot.hour + 1, 45)}` : 'Fri, Oct 10, 2025 1:30 PM - 1:45 PM'}</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Staff Member</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setAppointmentChanged(true)}>
              <Text style={styles.dropdownText}>
                {selectedStaffId
                  ? `${allStaff.find(s => s.id === selectedStaffId)?.firstName} ${allStaff.find(s => s.id === selectedStaffId)?.lastName}`
                  : `${defaultStaff.firstName} ${defaultStaff.lastName}`}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resources</Text>
            <Text style={styles.emptyText}>No resources required</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add notes..."
              placeholderTextColor="#999"
              multiline
              onChangeText={() => setAppointmentChanged(true)}
            />
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderLeftSidebar = () => (
    <View style={styles.sidebar}>
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput style={styles.searchInput} placeholder="Patient Search..." placeholderTextColor="#999" />
      </View>
      <TouchableOpacity style={styles.staffDropdown}><Text style={styles.dropdownText}>All Staff ▼</Text></TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Staff Visibility</Text>
        {allStaff.map((staff) => (
          <TouchableOpacity
            key={staff.id}
            style={styles.staffVisibilityItem}
            onPress={() => toggleStaff(staff.id)}
          >
            <View style={[styles.checkbox, visibleStaff[staff.id] && styles.checkboxChecked]}>
              {visibleStaff[staff.id] && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <View style={[styles.staffCircleSmall, { backgroundColor: staff.color }]}>
              <Text style={styles.staffInitialsSmall}>{staff.initials}</Text>
            </View>
            <Text style={styles.staffName}>{staff.firstName} {staff.lastName}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />
      {appointmentTypes.map((treatment, index) => (
        <TouchableOpacity key={index} style={styles.treatmentItem}>
          <View style={[styles.treatmentColor, { backgroundColor: treatment.color }]} />
          <View style={styles.treatmentInfo}>
            <Text style={styles.treatmentName}>{treatment.name}</Text>
            <Text style={styles.treatmentDuration}>{treatment.description}</Text>
          </View>
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.breakButton}><Text style={styles.breakText}>☕ Break</Text></TouchableOpacity>
    </View>
  );

  const renderScheduleGrid = () => {
    const weekDays = getWeekDays();
    const filteredDays = viewMode === 'day'
      ? weekDays.filter((day, idx) => formatDate(day).isToday)
      : weekDays.filter((day, idx) => visibleDays[idx]);
    const todayIndex = weekDays.findIndex((day, idx) => formatDate(day).isToday);

    return (
      <View style={styles.scheduleContainer}>
        <View style={styles.weekHeader}>
          <Text style={styles.dateRange}>{viewMode === 'day' ? 'Today - October 7th, 2025' : 'October 5th - 11th 2025'}</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton}><Text style={styles.iconButtonText}>Reminders</Text></TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}><Text style={styles.iconButtonText}>Wait List</Text></TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, isFullscreen && styles.iconButtonActive]}
              onPress={() => setIsFullscreen(!isFullscreen)}
            >
              <Text style={[styles.iconButtonText, isFullscreen && styles.iconButtonActiveText]}>
                {isFullscreen ? '◧' : '⛶'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}><Text style={styles.iconButtonText}>☰</Text></TouchableOpacity>
          </View>
        </View>

        <View style={styles.dayHeaders}>
          <View style={styles.timeColumn}><Text style={styles.staffLabel}>Staff</Text></View>
          {filteredDays.map((day, visibleIndex) => {
            const actualIndex = viewMode === 'day' ? todayIndex : weekDays.findIndex(d => d.getTime() === day.getTime());
            const formatted = formatDate(day);
            const dayStyle = formatted.isToday ? styles.todayColumn : formatted.isPast ? styles.pastColumn : styles.dayColumn;
            const textColor = formatted.isToday ? colors.today : formatted.isPast ? '#999' : colors.primary;

            // Count staff with shifts on this day to set proper flex
            const staffWithShiftsCount = allStaff.filter(staff => visibleStaff[staff.id] && getStaffShiftForDay(staff.id, actualIndex)).length;

            return (
              <View key={actualIndex} style={[styles.dayColumnHeader, dayStyle, { flex: staffWithShiftsCount }]}>
                <View style={styles.dayTop}>
                  <Text style={[styles.dayLabel, { color: textColor }]}>
                    {formatted.isToday ? 'Today' : formatted.dayName}
                  </Text>
                  <Text style={[styles.dayDateText, { color: formatted.isPast ? '#999' : '#666' }]}>
                    {formatted.monthDay}, 2025
                  </Text>
                </View>
                <View style={styles.staffHeaderRow}>
                  {allStaff.map((staff) => {
                    if (!visibleStaff[staff.id]) return null;
                    const hasShift = getStaffShiftForDay(staff.id, actualIndex);
                    if (!hasShift) return null;

                    const count = getAppointmentCount(actualIndex, staff.id);
                    return (
                      <View key={staff.id} style={styles.staffHeaderCell}>
                        <Text style={[styles.staffInitials, { color: staff.color }]}>{staff.initials}</Text>
                        <View style={[styles.countCircleSmall, { backgroundColor: staff.color }]}>
                          <Text style={styles.countTextSmall}>{count}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.dividerTimeColumn} />
          {filteredDays.map((day, dayIdx) => {
            const actualIndex = viewMode === 'day' ? todayIndex : weekDays.findIndex(d => d.getTime() === day.getTime());
            return allStaff.map((staff) => {
              const hasShift = getStaffShiftForDay(staff.id, actualIndex);
              if (!hasShift) return null;
              return <View key={`${dayIdx}-${staff.id}`} style={styles.dividerCell} />;
            });
          })}
        </View>

        <ScrollView ref={scrollViewRef} style={styles.gridScroll}>
          {timeSlots.map((slot, timeIndex) => {
            const isCurrentTime = slot.hour === currentHour && slot.minute === currentMinute;
            const showTimeLabel = slot.isHourStart;

            return (
              <View key={timeIndex} style={[styles.timeRow, slot.isHourStart && styles.timeRowBold]}>
                <View style={styles.timeLabel}>
                  {showTimeLabel && <Text style={styles.timeLabelText}>{slot.time}</Text>}
                </View>
                {filteredDays.map((day, visibleIndex) => {
                  const actualDayIndex = viewMode === 'day' ? todayIndex : weekDays.findIndex(d => d.getTime() === day.getTime());
                  const formatted = formatDate(day);

                  // Count staff with shifts on this day to set proper flex
                  const staffWithShiftsCount = allStaff.filter(staff => visibleStaff[staff.id] && getStaffShiftForDay(staff.id, actualDayIndex)).length;

                  return (
                    <View key={actualDayIndex} style={[styles.dayContainer, { flex: staffWithShiftsCount }]}>
                      {allStaff.map((staff) => {
                        if (!visibleStaff[staff.id]) return null;
                        const hasShift = getStaffShiftForDay(staff.id, actualDayIndex);
                        if (!hasShift) return null;

                        const shiftStatus = isInShift(staff.id, actualDayIndex, slot.hour, slot.minute);
                        const cellAppointments = [
                          ...convertedAppointments.filter(
                            apt => apt.dayIndex === actualDayIndex && apt.timeIndex === timeIndex && apt.staffId === staff.id
                          ),
                          ...appointments.filter(
                            apt => apt.dayIndex === actualDayIndex && apt.timeIndex === timeIndex && apt.staffId === staff.id && apt.status === 'draft'
                          )
                        ];

                        let cellBg = 'white';
                        if (formatted.isPast) cellBg = '#fafafa';
                        else if (formatted.isToday) cellBg = '#FFFBF5';

                        let shiftBg = null;
                        if (shiftStatus === 'shift') shiftBg = 'rgba(100, 149, 237, 0.5)';
                        else if (shiftStatus === 'break') shiftBg = 'rgba(255, 193, 7, 0.3)';

                        const cellKey = `${actualDayIndex}-${staff.id}-${timeIndex}`;
                        const isHovered = hoveredSlot === cellKey;

                        return (
                          <TouchableOpacity
                            key={`${actualDayIndex}-${staff.id}`}
                            style={[
                              styles.staffCell,
                              { backgroundColor: cellBg },
                              draggedAppointment && styles.dropZone
                            ]}
                            onPress={() => {
                              setSelectedStaffId(staff.id);
                              handleSlotClick(actualDayIndex, timeIndex, slot, staff.id);
                            }}
                            onLongPress={() => handleDropOnCell(actualDayIndex, timeIndex)}
                            onMouseEnter={() => setHoveredSlot(cellKey)}
                            onMouseLeave={() => setHoveredSlot(null)}
                          >
                            {shiftBg && (
                              <View style={[styles.shiftBackground, { backgroundColor: shiftBg }]} />
                            )}
                            {isHovered && (
                              <View style={styles.timeTooltip}>
                                <View style={[styles.timeTooltipLine, { backgroundColor: staff.color }]} />
                                <Text style={styles.timeTooltipText}>{slot.time}</Text>
                              </View>
                            )}
                            {isCurrentTime && formatted.isToday && (
                              <View style={styles.currentTimeIndicator}>
                                <View style={styles.currentTimeDot} />
                                <View style={styles.currentTimeLine} />
                              </View>
                            )}
                            {cellAppointments.map((apt, idx) => (
                              <View key={idx} style={[styles.appointment, {
                                backgroundColor: apt.status === 'draft' ? '#ddd' : apt.color,
                                height: apt.duration * 19,
                                opacity: apt.status === 'cancelled' || apt.status === 'cancelled_charged' ? 0.5 : apt.status === 'draft' ? 0.6 : draggedAppointment?.id === apt.id ? 0.3 : 1
                              }]}>
                                <TouchableOpacity style={styles.appointmentTouchable} onPress={() => handleAppointmentClick(apt)} onLongPress={() => setDraggedAppointment(apt)} delayLongPress={200}>
                                  {apt.status === 'draft' ? (
                                    <Text style={styles.appointmentPatient}>New Appointment...</Text>
                                  ) : (
                                    <>
                                      <Text style={styles.appointmentPatient}>{apt.patient}</Text>
                                      <Text style={styles.appointmentType}>{apt.type}</Text>
                                      {apt.status === 'arrived' && <Text style={styles.appointmentStatus}>✓ Arrived</Text>}
                                      {apt.status === 'cancelled' && <Text style={styles.appointmentStatus}>✕ Cancelled</Text>}
                                      {apt.status === 'cancelled_charged' && <Text style={styles.appointmentStatus}>$ Cancelled</Text>}
                                      {draggedAppointment?.id === apt.id && <Text style={styles.draggingText}>Dragging...</Text>}
                                    </>
                                  )}
                                </TouchableOpacity>
                              </View>
                            ))}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.bottomControls}>
          <View style={styles.bottomLeft}>
            <TouchableOpacity style={styles.navButton}><Text style={styles.navButtonText}>‹</Text></TouchableOpacity>
            <TouchableOpacity style={styles.controlButton}><Text style={styles.controlButtonText}>Today</Text></TouchableOpacity>
            <TouchableOpacity style={styles.navButton}><Text style={styles.navButtonText}>›</Text></TouchableOpacity>

            <TouchableOpacity style={styles.checkboxContainer} onPress={toggleAll}>
              <View style={[styles.checkbox, visibleDays.every(v => v) && styles.checkboxChecked]}>
                {visibleDays.every(v => v) && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>All</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.checkboxContainer} onPress={toggleWeekdays}>
              <View style={[styles.checkbox, showWeekdays && styles.checkboxChecked]}>
                {showWeekdays && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Weekdays</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.checkboxContainer} onPress={toggleWeekend}>
              <View style={[styles.checkbox, showWeekend && styles.checkboxChecked]}>
                {showWeekend && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Weekend</Text>
            </TouchableOpacity>

            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
              <TouchableOpacity key={day} style={styles.checkboxContainer} onPress={() => toggleDay(idx)}>
                <View style={[styles.checkbox, visibleDays[idx] && styles.checkboxChecked]}>
                  {visibleDays[idx] && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>{day}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.bottomRight}>
            <TouchableOpacity
              style={[styles.viewButton, viewMode === 'day' && styles.viewButtonActive]}
              onPress={() => setViewMode('day')}
            >
              <Text style={[styles.viewButtonText, viewMode === 'day' && styles.viewButtonActiveText]}>Day</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewButton, viewMode === 'week' && styles.viewButtonActive]}
              onPress={() => setViewMode('week')}
            >
              <Text style={[styles.viewButtonText, viewMode === 'week' && styles.viewButtonActiveText]}>Week</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.viewButton}><Text style={styles.viewButtonText}>👤 Staff Today</Text></TouchableOpacity>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.viewButtonText}>📅 Go To Date</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}><Text>⚙</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <MasterLayout currentPage="Schedule" showLeftSidebar={!isFullscreen} leftSidebar={renderLeftSidebar()} showRightSidebar={!isFullscreen && showBookingSidebar} rightSidebar={renderBookingSidebar()}>
      {renderScheduleGrid()}

      {showDatePicker && (
        <Modal
          visible={showDatePicker}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.datePickerModal}>
              <Text style={styles.modalTitle}>Go To Date</Text>
              {Platform.OS === 'web' ? (
                <input
                  type="date"
                  style={{
                    borderWidth: 1,
                    borderColor: '#e0e0e0',
                    borderRadius: 4,
                    padding: 12,
                    fontSize: 14,
                    marginBottom: 16,
                    width: '100%',
                  }}
                  value={selectedDate.toISOString().split('T')[0]}
                  onChange={(e) => {
                    const dateStr = e.target.value;
                    if (dateStr) {
                      setSelectedDate(new Date(dateStr));
                    }
                  }}
                />
              ) : (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, date) => {
                    if (date) {
                      setSelectedDate(date);
                    }
                  }}
                  style={styles.datePicker}
                />
              )}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Go</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  staffDropdown: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  dropdownText: { fontSize: 14, color: '#333' },
  staffBadge: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  staffCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  staffInitials: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  staffName: { fontSize: 13, color: '#333' },
  staffVisibilityItem: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 8 },
  staffCircleSmall: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  staffInitialsSmall: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 8 },
  treatmentItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  treatmentColor: { width: 40, height: 40, borderRadius: 4, marginRight: 10 },
  treatmentInfo: { flex: 1 },
  treatmentName: { fontSize: 13, color: '#333', marginBottom: 2, fontWeight: '500' },
  treatmentDuration: { fontSize: 11, color: '#666' },
  breakButton: { margin: 12, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4, alignItems: 'center', borderWidth: 1, borderColor: '#e0e0e0' },
  breakText: { fontSize: 14, color: '#333' },

  bookingSidebar: { flex: 1, backgroundColor: 'white' },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  bookingTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  closeButton: { padding: 4 },
  closeButtonText: { fontSize: 20, color: '#666' },
  bookingContent: { flex: 1 },
  section: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  sectionTitle: { fontSize: 12, fontWeight: '600', color: '#666', marginBottom: 12, textTransform: 'uppercase' },
  bookButton: { backgroundColor: colors.primary, padding: 12, borderRadius: 4, alignItems: 'center' },
  bookButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  dropdown: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, backgroundColor: 'white' },
  dropdownPlaceholder: { fontSize: 14, color: '#999' },
  dropdownArrow: { fontSize: 12, color: '#666' },
  newPatientButton: { backgroundColor: 'white', padding: 10, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, alignItems: 'center', marginBottom: 12 },
  newPatientButtonText: { fontSize: 13, color: '#333' },
  searchBox: { flexDirection: 'row', alignItems: 'center', padding: 10, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, marginBottom: 12 },
  emptyText: { fontSize: 13, color: '#999', fontStyle: 'italic' },
  dateTimeText: { fontSize: 12, color: '#666', marginTop: 8 },
  staffText: { fontSize: 14, color: '#333' },
  notesInput: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, padding: 10, fontSize: 14, color: '#333', minHeight: 80, textAlignVertical: 'top' },
  patientName: { fontSize: 16, fontWeight: '600', color: '#333' },
  treatmentBadge: { flexDirection: 'row', alignItems: 'center' },
  treatmentColorSmall: { width: 16, height: 16, borderRadius: 4, marginRight: 8 },
  treatmentText: { fontSize: 14, color: '#333' },
  infoText: { fontSize: 14, color: '#333', marginBottom: 4 },
  durationText: { fontSize: 12, color: '#666' },
  statusBadge: { padding: 8, borderRadius: 4, alignSelf: 'flex-start' },
  statusText: { fontSize: 13, fontWeight: '600', color: 'white' },
  status_scheduled: { backgroundColor: '#4CAF50' },
  status_arrived: { backgroundColor: '#2196F3' },
  status_cancelled: { backgroundColor: '#999' },
  status_cancelled_charged: { backgroundColor: '#FF9800' },
  actionButton: { backgroundColor: colors.primary, padding: 12, borderRadius: 4, alignItems: 'center', marginBottom: 8 },
  actionButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  cancelButton: { backgroundColor: '#999' },
  warningButton: { backgroundColor: '#FF9800' },
  deleteButton: { backgroundColor: '#f44336' },
  helpText: { fontSize: 13, color: '#666', fontStyle: 'italic' },

  scheduleContainer: { flex: 1, backgroundColor: '#f8f8f8' },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  dateRange: { fontSize: 24, fontWeight: '300', color: '#999' },
  headerRight: { flexDirection: 'row', gap: 12 },
  iconButton: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4 },
  iconButtonText: { fontSize: 13, color: '#333' },
  iconButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  iconButtonActiveText: { color: 'white' },

  dayHeaders: { flexDirection: 'row', backgroundColor: 'white' },
  timeColumn: { width: 60, justifyContent: 'center', alignItems: 'center', borderRightWidth: 1, borderRightColor: '#ddd' },
  staffLabel: { fontSize: 14, fontWeight: '600', color: '#333' },
  dayColumn: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#ddd' },
  dayColumnHeader: { flex: 1 },
  todayColumn: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#ddd', backgroundColor: '#FFF5E6' },
  pastColumn: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#ddd', backgroundColor: '#f5f5f5' },

  dayTop: { padding: 8, alignItems: 'center' },
  dayLabel: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  dayDateText: { fontSize: 11 },
  dayDivider: { height: 1, backgroundColor: '#ddd', marginHorizontal: 0 },
  dayBottom: { padding: 8, alignItems: 'center' },
  staffHeaderRow: { flexDirection: 'row', padding: 4, borderTopWidth: 1, borderTopColor: '#ddd' },
  staffHeaderCell: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  staffHeaderEmpty: { flex: 1 },
  staffNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  staffNameInline: { fontSize: 11 },
  countCircle: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#999', justifyContent: 'center', alignItems: 'center' },
  countText: { fontSize: 11, color: 'white', fontWeight: '600' },
  countCircleSmall: { width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  countTextSmall: { fontSize: 9, color: 'white', fontWeight: '600' },

  dividerRow: { flexDirection: 'row', height: 1, backgroundColor: '#ddd' },
  dividerTimeColumn: { width: 60, backgroundColor: '#ddd', borderRightWidth: 1, borderRightColor: '#ddd' },
  dividerCell: { flex: 1, backgroundColor: '#ddd', borderLeftWidth: 1, borderLeftColor: '#ddd' },

  gridScroll: { flex: 1 },
  timeRow: { flexDirection: 'row', height: 20, borderBottomWidth: 1, borderBottomColor: '#e8e8e8' },
  timeRowBold: { borderBottomWidth: 1, borderBottomColor: '#ddd' },
  timeLabel: { width: 60, paddingTop: 2, paddingRight: 8, borderRightWidth: 1, borderRightColor: '#ddd', backgroundColor: 'white', justifyContent: 'flex-start' },
  timeLabelText: { fontSize: 10, color: '#666', textAlign: 'right' },
  dayContainer: { flexDirection: 'row', borderLeftWidth: 1, borderLeftColor: '#ddd' },
  timeCell: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#ddd', backgroundColor: 'white', position: 'relative' },
  staffCell: { flex: 1, borderLeftWidth: 1, borderLeftColor: '#ddd', backgroundColor: 'white', position: 'relative', height: 20 },
  todayCell: { backgroundColor: '#FFFBF5' },
  pastCell: { backgroundColor: '#fafafa' },
  dropZone: { borderWidth: 2, borderColor: colors.primary, borderStyle: 'dashed' },

  currentTimeIndicator: { position: 'absolute', top: 0, left: -6, right: 0, flexDirection: 'row', alignItems: 'center', zIndex: 10 },
  currentTimeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF5252', marginRight: -2 },
  currentTimeLine: { flex: 1, height: 2, backgroundColor: '#FF5252' },

  shiftBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1 },
  timeTooltip: { position: 'absolute', top: -22, left: 0, backgroundColor: '#333', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, zIndex: 15, flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeTooltipLine: { width: 3, height: 16, borderRadius: 2 },
  timeTooltipText: { fontSize: 11, color: 'white', fontWeight: '600' },
  appointment: { position: 'absolute', top: 2, left: 2, right: 2, borderRadius: 4, padding: 6, zIndex: 10 },
  appointmentTouchable: { flex: 1 },
  appointmentPatient: { fontSize: 11, color: 'white', fontWeight: '600', marginBottom: 2 },
  appointmentType: { fontSize: 9, color: 'white', opacity: 0.9 },
  appointmentStatus: { fontSize: 9, color: 'white', fontWeight: 'bold', marginTop: 2 },
  draggingText: { fontSize: 10, color: 'white', fontWeight: 'bold', marginTop: 4 },

  bottomControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#ddd' },
  bottomLeft: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  bottomRight: { flexDirection: 'row', gap: 8 },
  navButton: { paddingHorizontal: 8, paddingVertical: 6 },
  navButtonText: { fontSize: 18, color: '#666' },
  controlButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'white', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4 },
  controlButtonText: { fontSize: 13, color: '#333' },
  viewButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'white', borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4 },
  viewButtonText: { fontSize: 13, color: '#333' },
  viewButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  viewButtonActiveText: { fontSize: 13, color: 'white', fontWeight: '500' },

  checkboxContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 8 },
  checkbox: { width: 18, height: 18, borderWidth: 2, borderColor: '#e0e0e0', borderRadius: 3, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { fontSize: 12, color: 'white', fontWeight: 'bold' },
  checkboxLabel: { fontSize: 12, color: '#333' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  datePickerModal: { backgroundColor: 'white', borderRadius: 8, padding: 24, width: 320, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16, color: '#333' },
  datePicker: { width: '100%', marginBottom: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 },
  modalButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 4, borderWidth: 1, borderColor: '#e0e0e0' },
  modalButtonPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  modalButtonText: { fontSize: 14, color: '#333' },
  modalButtonTextPrimary: { color: 'white', fontWeight: '600' },
});
