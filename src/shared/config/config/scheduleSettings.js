// Global Schedule Settings Configuration

export const SCHEDULE_SETTINGS = {
  // Time Range
  startHour: 6,        // Calendar starts at 6 AM
  endHour: 21,         // Calendar ends at 9 PM (21:00)

  // Shift Hours
  shiftStartHour: 9,   // Shift starts at 9 AM
  shiftEndHour: 17,    // Shift ends at 5 PM

  // Time Slot Configuration
  slotDuration: 60,    // Duration of each time slot in minutes

  // Business Hours
  businessDays: [1, 2, 3, 4, 5], // Monday to Friday (0 = Sunday, 6 = Saturday)

  // Default View
  defaultView: 'week', // 'day', 'week', 'month'

  // Colors
  colors: {
    primary: '#00C1CA',
    today: '#FF9F43',
    shiftBackground: '#FAFAFA',
    todayBackground: '#FFFBF5',
  },

  // Appointment Types
  appointmentTypes: [
    {
      id: 1,
      name: 'Massage Treatment',
      duration: 75,
      color: '#87CEEB',
      description: '75 Minutes'
    },
    {
      id: 2,
      name: 'Massage Treatment - Requested Student',
      duration: 75,
      color: '#A8D5BA',
      description: '75 Minutes'
    },
    {
      id: 3,
      name: 'Massage Treatment - Female Requested',
      duration: 75,
      color: '#FFB6C1',
      description: '75 Minutes'
    },
    {
      id: 4,
      name: 'Complimentary Massage Treatment',
      duration: 75,
      color: '#FFD39A',
      description: '75 Minutes'
    },
  ],

  // Staff Configuration
  defaultStaff: {
    id: 1,
    firstName: 'Mohammedrais',
    lastName: 'Shaikh',
    initials: 'M.S.',
    email: 'admin@jane.com',
    role: 'admin',
  },
};

// Helper Functions
export const getTimeSlots = () => {
  const slots = [];
  const { startHour, endHour } = SCHEDULE_SETTINGS;

  for (let i = 0; i < (endHour - startHour + 1); i++) {
    const hour = i + startHour;
    const isShiftHour = hour >= SCHEDULE_SETTINGS.shiftStartHour &&
                        hour <= SCHEDULE_SETTINGS.shiftEndHour;

    // Generate 15-minute slots for each hour
    for (let minute = 0; minute < 60; minute += 15) {
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : hour === 12 ? 12 : hour;
      const displayMinute = minute.toString().padStart(2, '0');

      slots.push({
        time: `${displayHour}:${displayMinute} ${period}`,
        hour,
        minute,
        isShiftHour,
        isHourStart: minute === 0
      });
    }
  }

  return slots;
};

export const isBusinessDay = (dayOfWeek) => {
  return SCHEDULE_SETTINGS.businessDays.includes(dayOfWeek);
};

export const getAppointmentTypeById = (id) => {
  return SCHEDULE_SETTINGS.appointmentTypes.find(type => type.id === id);
};

export const getAppointmentTypeByName = (name) => {
  return SCHEDULE_SETTINGS.appointmentTypes.find(type => type.name === name);
};

// Format time helper
export const formatTime = (hour, minute = 0) => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 12 ? 12 : hour;
  const displayMinute = minute.toString().padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
};

// Get week date range
export const getWeekDays = (startDate) => {
  const days = [];
  const start = new Date(startDate);
  start.setDate(start.getDate() - start.getDay()); // Start from Sunday

  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    days.push(date);
  }

  return days;
};

// Check if date is today
export const isToday = (date) => {
  const today = new Date();
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
};

export default SCHEDULE_SETTINGS;
