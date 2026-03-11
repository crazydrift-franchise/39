import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { Employee } from "./calendarTypes";
import { format, addDays, startOfWeek, startOfMonth, getDaysInMonth } from "date-fns";

interface ScheduleViewProps {
  employees: Employee[];
}

const RU_DAYS_SHORT = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const RU_MONTHS = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];

// Load/save working days from localStorage (until backend schedule endpoint is added)
const SCHED_KEY = "planner_schedule_v1";
function loadSchedule(): Record<string, Set<string>> {
  try {
    const raw = localStorage.getItem(SCHED_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw) as Record<string, string[]>;
    const result: Record<string, Set<string>> = {};
    for (const [k, v] of Object.entries(obj)) result[k] = new Set(v);
    return result;
  } catch { return {}; }
}
function saveSchedule(s: Record<string, Set<string>>) {
  const obj: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(s)) obj[k] = [...v];
  localStorage.setItem(SCHED_KEY, JSON.stringify(obj));
}

function dateKey(empId: string, date: string) { return `${empId}::${date}`; }

export function ScheduleView({ employees }: ScheduleViewProps) {
  const [mode, setMode]       = useState<"week" | "month">("week");
  const [baseDate, setBaseDate] = useState(() => {
    const d = new Date(); d.setHours(0,0,0,0);
    return startOfWeek(d, { weekStartsOn: 1 });
  });
  const [schedule, setSchedule] = useState<Record<string, Set<string>>>(loadSchedule);

  // Sync schedule to storage
  useEffect(() => { saveSchedule(schedule); }, [schedule]);

  // Build column dates
  const days: Date[] = [];
  if (mode === "week") {
    const weekStart = startOfWeek(baseDate, { weekStartsOn: 1 });
    for (let i = 0; i < 7; i++) days.push(addDays(weekStart, i));
  } else {
    const ms = startOfMonth(baseDate);
    const count = getDaysInMonth(ms);
    for (let i = 0; i < count; i++) days.push(addDays(ms, i));
  }

  const today = format(new Date(), "yyyy-MM-dd");

  const navigate = (dir: number) => {
    setBaseDate(d => {
      const nd = new Date(d);
      nd.setDate(nd.getDate() + (mode === "week" ? 7 * dir : getDaysInMonth(d) * dir));
      return nd;
    });
  };

  const periodLabel = mode === "week"
    ? `${format(days[0], "d MMM")} – ${format(days[days.length - 1], "d MMM yyyy")}`
    : `${RU_MONTHS[days[0].getMonth()]} ${days[0].getFullYear()}`;

  const activeEmployees = employees.filter(e => !e.isArchived);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
        <Calendar className="w-4 h-4 text-blue-500" />
        <h2 className="font-semibold text-gray-900">График работы</h2>

        <div className="flex items-center bg-gray-100 rounded-xl p-1 ml-2">
          {(["week", "month"] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-lg text-sm transition-all ${mode === m ? "bg-white shadow-sm text-gray-900 font-medium" : "text-gray-500 hover:text-gray-700"}`}
            >
              {m === "week" ? "Неделя" : "Месяц"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 ml-auto">
          <button onClick={() => navigate(-1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-700 min-w-[160px] text-center">{periodLabel}</span>
          <button onClick={() => navigate(1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-4">
        {activeEmployees.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Calendar className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">Нет активных сотрудников</p>
            <p className="text-xs mt-1">Добавьте сотрудников в панели управляющего</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
              <colgroup>
                <col style={{ width: "160px" }} />
                {days.map((_, i) => <col key={i} style={{ width: `${Math.max(32, 640 / days.length)}px` }} />)}
              </colgroup>
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide sticky left-0 bg-gray-50 z-10">
                    Сотрудник
                  </th>
                  {days.map(d => {
                    const ds = format(d, "yyyy-MM-dd");
                    const isToday = ds === today;
                    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                    return (
                      <th key={ds} className={`py-2 text-center text-xs font-medium ${
                        isToday ? "bg-blue-50 text-blue-600" :
                        isWeekend ? "bg-orange-50 text-orange-400" :
                        "text-gray-500"
                      }`}>
                        <div>{RU_DAYS_SHORT[d.getDay()]}</div>
                        <div className={`text-sm font-bold mt-0.5 ${isToday ? "text-blue-600" : isWeekend ? "text-orange-500" : "text-gray-800"}`}>
                          {d.getDate()}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {activeEmployees.map((emp, ri) => (
                  <tr key={emp.id} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                    {/* Employee name */}
                    <td className={`px-4 py-2.5 sticky left-0 z-10 border-r border-gray-100 ${ri % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: emp.color }}>
                          {emp.name.slice(0, 1)}
                        </div>
                        <span className="text-sm text-gray-800 truncate font-medium">{emp.name}</span>
                      </div>
                    </td>
                    {/* Day cells — read only (green = working shift) */}
                    {days.map(d => {
                      const ds = format(d, "yyyy-MM-dd");
                      const key = dateKey(emp.id, ds);
                      const isWorking = schedule[emp.id]?.has(ds) ?? false;
                      const isToday = ds === today;
                      return (
                        <td key={ds} className={`p-1 text-center border-l border-gray-100 ${isToday ? "bg-blue-50/30" : ""}`}>
                          {isWorking && (
                            <div
                              className="mx-auto rounded-md"
                              style={{ backgroundColor: "#16A34A", width: 22, height: 22 }}
                              title={`${emp.name} работает ${ds}`}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 px-1">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: "#16A34A" }} />
            Рабочая смена
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-4 h-4 rounded bg-blue-100" />
            Сегодня
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-4 h-4 rounded bg-orange-50 border border-orange-100" />
            Выходной
          </div>
          <p className="ml-auto text-xs text-gray-400">Смены устанавливаются в настройках сотрудника</p>
        </div>
      </div>
    </div>
  );
}
