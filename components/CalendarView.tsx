import React from 'react';
import { useApp } from '../store';
import { DealStatus, ProductionStage } from '../types';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Video, Mail } from 'lucide-react';

const CalendarView = () => {
  const { deals, projects, brands } = useApp();
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const getBrandName = (brandId?: string) => brands.find(b => b.id === brandId)?.name || 'Unknown';

  // Aggregate Events
  const events = [
    ...deals
      .filter(d => d.status !== DealStatus.COMPLETED && d.status !== DealStatus.REJECTED)
      .map(d => ({
        id: d.id,
        date: new Date(d.followUpDate),
        title: `Follow up: ${getBrandName(d.brandId)}`,
        type: 'pitch',
        status: d.status
      })),
    ...projects
      .filter(p => p.postDate)
      .map(p => ({
        id: p.id,
        date: new Date(p.postDate!),
        title: `Post: ${getBrandName(deals.find(d => d.id === p.dealId)?.brandId)}`,
        type: 'post',
        status: p.stage
      }))
  ];

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar</h2>
        <div className="flex items-center gap-4">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-full text-gray-600 dark:text-gray-300"><ChevronLeft className="w-5 h-5" /></button>
          <span className="text-lg font-medium w-32 text-center text-gray-900 dark:text-white">{format(currentDate, 'MMMM yyyy')}</span>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-full text-gray-600 dark:text-gray-300"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex-1 flex flex-col overflow-hidden">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 grid grid-cols-7 auto-rows-fr overflow-y-auto">
          {calendarDays.map(day => {
            const dayEvents = events.filter(e => isSameDay(e.date, day));
            return (
              <div 
                key={day.toISOString()} 
                className={`
                  min-h-[100px] border-b border-r border-gray-100 p-2 flex flex-col gap-1
                  ${!isSameMonth(day, monthStart) ? 'bg-gray-50 text-gray-400' : 'bg-white'}
                  ${isToday(day) ? 'bg-indigo-50' : ''}
                `}
              >
                <div className={`text-right text-xs mb-1 ${isToday(day) ? 'font-bold text-indigo-600' : ''}`}>
                  {format(day, 'd')}
                </div>
                
                {dayEvents.map((event, idx) => (
                  <div 
                    key={`${event.id}-${idx}`}
                    className={`
                      text-[10px] sm:text-xs p-1 rounded border truncate flex items-center gap-1
                      ${event.type === 'pitch' 
                        ? 'bg-amber-50 border-amber-100 text-amber-800' 
                        : 'bg-indigo-50 border-indigo-100 text-indigo-800'}
                    `}
                    title={event.title}
                  >
                    {event.type === 'pitch' ? <Mail className="w-3 h-3 flex-shrink-0" /> : <Video className="w-3 h-3 flex-shrink-0" />}
                    <span className="truncate">{event.title}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="mt-4 flex gap-6 text-sm">
        <div className="flex items-center gap-2">
           <div className="w-3 h-3 bg-amber-50 border border-amber-200 rounded"></div>
           <span className="text-gray-600">Follow Ups</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-3 h-3 bg-indigo-50 border border-indigo-200 rounded"></div>
           <span className="text-gray-600">Content Deadlines</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;