import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DatePickerBookingProps {
  onDateSelect: (date: string) => void;
  selectedDate?: string;
  minDate?: Date;
}

export default function DatePickerBooking({
  onDateSelect,
  selectedDate,
  minDate = new Date(),
}: DatePickerBookingProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date(minDate));

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const previousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    if (newDate >= minDate) {
      setCurrentMonth(newDate);
    }
  };

  const nextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };

  const handleDateClick = (day: number) => {
    const selected = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day,
    );
    const dateStr = format(selected, "yyyy-MM-dd");
    onDateSelect(dateStr);
  };

  const isDateDisabled = (day: number) => {
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day,
    );
    // Disable Sundays
    if (date.getDay() === 0) return true;
    // Disable past dates
    if (date < minDate) return true;
    return false;
  };

  const isDateSelected = (day: number) => {
    if (!selectedDate) return false;
    const date = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day,
    );
    const dateStr = format(date, "yyyy-MM-dd");
    return dateStr === selectedDate;
  };

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days = [];

  // Empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const monthName = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR });

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 p-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={previousMonth}
          disabled={
            new Date(
              currentMonth.getFullYear(),
              currentMonth.getMonth() - 1,
              1,
            ) < minDate
          }
          className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h3 className="font-semibold text-slate-900 dark:text-white capitalize">
          {monthName}
        </h3>
        <button
          onClick={nextMonth}
          className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded"
        >
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Week days */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-semibold text-slate-600 dark:text-slate-400 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const isDisabled = day !== null && isDateDisabled(day);
          const isSelected = day !== null && isDateSelected(day);

          return (
            <button
              key={index}
              onClick={() =>
                day !== null && !isDisabled && handleDateClick(day)
              }
              disabled={isDisabled}
              className={`
                aspect-square rounded-lg text-sm font-medium transition-colors
                ${day === null ? "invisible" : ""}
                ${
                  isDisabled
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-zinc-800"
                }
                ${isSelected ? "bg-rose-500 text-white hover:bg-rose-600" : ""}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-slate-400">
        <p>✓ Domingos desabilitados</p>
        <p>✓ Datas passadas desabilitadas</p>
      </div>
    </div>
  );
}
