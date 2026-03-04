import api from './api';
import {
  CalendarInfo,
  MonthlyCalendarResponse,
  UpcomingEventsResponse,
} from '../types';

const calendarService = {
  getCalendarInfo: (date?: string | Date) => {
    const params = date
      ? { date: date instanceof Date ? date.toISOString() : date }
      : {};
    // Unified endpoint:
    // - Always returns basic info
    // - Returns fengShui if user/tier allows & cached/quota available, else fengShui=null
    return api.get<CalendarInfo>('/calendar', { params });
  },

  getMonthlyCalendar: (year: number, month: number) => {
    return api.get<MonthlyCalendarResponse>('/calendar/month', {
      params: { year, month },
      showLoading:true
    });
  },

  getUpcomingEvents: (days: number = 3, date?: string | Date) => {
    const params: any = { days };
    if (date) {
      params.date = date instanceof Date ? date.toISOString() : date;
    }
    return api.get<UpcomingEventsResponse>('/calendar/events/upcoming', {
      params,
    });
  },
};

export default calendarService;
