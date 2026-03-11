import { useState, useEffect } from "react";
import {
  Settings, Save, RotateCcw, Check, Plus, Trash2, X,
  Phone, Calendar, ChevronDown, ChevronUp, Info,
  Users, ArrowRightLeft, Star, Clock, DollarSign
} from "lucide-react";
import {
  TouchSetting, HolidaySetting, DEFAULT_TOUCH_DAYS,
  defaultTouchSettings, defaultHolidays, Employee, ShiftRecord
} from "./calendarTypes";

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

interface SettingsViewProps {
  onOpenYClients?: () => void;
  onBackup?: () => void;
  onRestore?: () => void;
  maxDailyCommTasks?: number;
  onChangeMaxDailyCommTasks?: (n: number) => void;
  touchSettings: TouchSetting[];
  holidays: HolidaySetting[];
  onChangeTouch: (s: TouchSetting[]) => void;
  onChangeHolidays: (h: HolidaySetting[]) => void;
  onOpenBlacklist?: () => void;
}

// ── Checkbox row ──────────────────────────────────────────────
function TouchRow({
  s, onToggle, onMessage, onDelete, isCustom
}: {
  s: TouchSetting; onToggle: () => void;
  onMessage: (v: string) => void; onDelete: () => void;
  isCustom?: boolean;
}) {
  const label =
    s.day === 1 ? "завтра" :
    s.day < 7   ? `через ${s.day} дня` :
    s.day === 7 ? "через неделю" :
    s.day < 30  ? `через ${s.day} дн.` :
    s.day < 60  ? `через ${Math.round(s.day / 7)} нед.` :
    s.day < 365 ? `через ${Math.round(s.day / 30)} мес.` :
                  `через ${Math.round(s.day / 365)} г.`;

  return (
    <div className={`transition-colors ${s.enabled ? "bg-white" : "bg-gray-50/60"}`}>
      <div className="flex items-start gap-3 px-4 py-3 group">
        {/* Checkbox */}
        <button
          onClick={onToggle}
          className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 border-2 transition-all ${
            s.enabled ? "bg-blue-500 border-blue-500 text-white" : "border-gray-300 bg-white hover:border-blue-400"
          }`}
        >
          {s.enabled && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-sm font-semibold ${s.enabled ? "text-gray-800" : "text-gray-400"}`}>
              День {s.day}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              s.enabled ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
            }`}>{label}</span>
            {isCustom && (
              <span className="text-xs px-1.5 py-0.5 bg-violet-100 text-violet-600 rounded-full">своя</span>
            )}
          </div>

          {s.enabled && (
            <input
              value={s.message}
              onChange={e => onMessage(e.target.value)}
              placeholder={`Шаблон сообщения для дня ${s.day}… (оставьте пустым для стандартного)`}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all"
              style={{ fontSize: "13px" }}
            />
          )}
        </div>

        {isCustom && (
          <button
            onClick={onDelete}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 mt-0.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Holiday row ──────────────────────────────────────────────
function HolidayRow({
  h, onChange, onDelete
}: {
  h: HolidaySetting; onChange: (updated: HolidaySetting) => void; onDelete: () => void;
}) {
  return (
    <div className={`transition-colors group ${h.enabled ? "bg-white" : "bg-gray-50/60"}`}>
      <div className="flex items-start gap-3 px-4 py-3">
        {/* Checkbox */}
        <button
          onClick={() => onChange({ ...h, enabled: !h.enabled })}
          className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-1 border-2 transition-all ${
            h.enabled ? "bg-orange-400 border-orange-400 text-white" : "border-gray-300 bg-white hover:border-orange-300"
          }`}
        >
          {h.enabled && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Date (MM-DD) */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Дата (ежегодно)</label>
            <input
              type="text"
              value={h.date}
              onChange={e => onChange({ ...h, date: e.target.value })}
              placeholder="ММ-ДД, напр. 01-01"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
          {/* Name */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Название праздника</label>
            <input
              type="text"
              value={h.name}
              onChange={e => onChange({ ...h, name: e.target.value })}
              placeholder="Новый год"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
          {/* Message */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Текст сообщения</label>
            <input
              type="text"
              value={h.message}
              onChange={e => onChange({ ...h, message: e.target.value })}
              placeholder="С праздником! {{name}}"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
          </div>
        </div>

        <button
          onClick={onDelete}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 mt-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Work Schedule Modal (п.4) ─────────────────────────────────
const SCHED_KEY = "planner_schedule_v1";
function loadScheduleRaw(): Record<string, string[]> {
  try { return JSON.parse(localStorage.getItem(SCHED_KEY) || "{}"); } catch { return {}; }
}
function saveScheduleRaw(obj: Record<string, string[]>) {
  localStorage.setItem(SCHED_KEY, JSON.stringify(obj));
}

function WorkScheduleModal({ emp, onClose }: { emp: Employee; onClose: () => void }) {
  const [schedule, setSchedule] = useState<Record<string, string[]>>(loadScheduleRaw);
  const [viewDate, setViewDate] = useState(() => { const d = new Date(); d.setDate(1); return d; });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const RU_M = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1);
    return { date: d.toISOString().slice(0, 10), dow: d.getDay() };
  });

  const empDays: Set<string> = new Set(schedule[emp.id] || []);

  const toggle = (date: string) => {
    const updated = new Set(empDays);
    if (updated.has(date)) updated.delete(date); else updated.add(date);
    const newSched = { ...schedule, [emp.id]: [...updated] };
    setSchedule(newSched);
    saveScheduleRaw(newSched);
  };

  const RU_DOW = ["Вс","Пн","Вт","Ср","Чт","Пт","Сб"];
  const workingCount = days.filter(d => empDays.has(d.date)).length;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: emp.color }}>
              {emp.name.slice(0,1)}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{emp.name}</p>
              <p className="text-xs text-gray-400">График работы</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth()-1, 1))}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
              <ChevronDown className="w-4 h-4 rotate-90" />
            </button>
            <span className="text-sm font-semibold text-gray-800">{RU_M[month]} {year}</span>
            <button onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth()+1, 1))}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
              <ChevronDown className="w-4 h-4 -rotate-90" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(d => (
              <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Offset for first day */}
            {Array.from({ length: (new Date(year, month, 1).getDay() + 6) % 7 }).map((_, i) => (
              <div key={`e${i}`} />
            ))}
            {days.map(({ date, dow }) => {
              const isWorking = empDays.has(date);
              const isWeekend = dow === 0 || dow === 6;
              const isToday = date === new Date().toISOString().slice(0,10);
              return (
                <button key={date} onClick={() => toggle(date)}
                  className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
                    isWorking ? "text-white shadow-sm" :
                    isToday ? "border-2 border-blue-400 text-blue-600" :
                    isWeekend ? "text-orange-400 hover:bg-orange-50" :
                    "text-gray-700 hover:bg-gray-100"
                  }`}
                  style={isWorking ? { backgroundColor: "#16A34A" } : {}}>
                  {new Date(date).getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: "#16A34A" }} />
              <span>Рабочая смена</span>
            </div>
            <span className="font-semibold text-gray-800">{workingCount} дней</span>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-gray-100">
          <button onClick={onClose} className="w-full py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-medium transition-colors">
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Shift Analytics Modal (п.6) ───────────────────────────────
function ShiftAnalyticsModal({ emp, shifts, onClose, onAddComment }: {
  emp: Employee;
  shifts: ShiftRecord[];
  onClose: () => void;
  onAddComment: (shiftId: string, comment: string) => void;
}) {
  const empShifts = shifts.filter(s => s.employeeId === emp.id).sort((a, b) => b.date.localeCompare(a.date));

  // Week navigation
  const getMonday = (d: Date) => {
    const day = d.getDay(); const diff = (day + 6) % 7;
    const m = new Date(d); m.setDate(d.getDate() - diff); m.setHours(0,0,0,0); return m;
  };
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + i);
    return fmt(d);
  });
  const RU_DOW = ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
  const fmtDate = (s: string) => { const d = new Date(s); return `${d.getDate()} ${["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"][d.getMonth()]}`; };

  const [commentEdit, setCommentEdit] = useState<{ shiftId: string; value: string } | null>(null);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: emp.color }}>
              {emp.name.slice(0,1)}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{emp.name}</p>
              <p className="text-xs text-gray-400">Аналитика смен</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Week navigation */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-100 flex-shrink-0">
          <button onClick={() => setWeekStart(d => { const nd = new Date(d); nd.setDate(d.getDate()-7); return nd; })}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
            <ChevronDown className="w-4 h-4 rotate-90" />
          </button>
          <span className="text-sm font-semibold text-gray-700 flex-1 text-center">
            {fmtDate(fmt(weekStart))} — {fmtDate(fmt(weekEnd))}
          </span>
          <button onClick={() => setWeekStart(d => { const nd = new Date(d); nd.setDate(d.getDate()+7); return nd; })}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
            <ChevronDown className="w-4 h-4 -rotate-90" />
          </button>
        </div>

        {/* Days table */}
        <div className="flex-1 overflow-y-auto">
          {days.map((date, i) => {
            const shift = empShifts.find(s => s.date === date);
            return (
              <div key={date} className={`px-5 py-4 border-b border-gray-50 ${shift ? "" : "opacity-40"}`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-800">
                    {RU_DOW[i]} · {fmtDate(date)}
                  </p>
                  {!shift && <span className="text-xs text-gray-400">Нет данных</span>}
                </div>

                {shift && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Login time */}
                    <div className="bg-blue-50 rounded-xl px-3 py-2">
                      <p className="text-xs text-blue-400 mb-0.5 flex items-center gap-1"><Clock className="w-3 h-3" />Пришёл</p>
                      <p className="text-sm font-bold text-blue-700">{shift.loginTime}</p>
                    </div>

                    {/* Open cash */}
                    <div className="bg-green-50 rounded-xl px-3 py-2 relative">
                      <p className="text-xs text-green-500 mb-0.5 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />Касса при приходе
                        {shift.openCashComment && (
                          <span className="relative group cursor-help ml-auto">
                            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                            <span className="absolute bottom-full right-0 mb-1 w-48 bg-gray-900 text-white text-xs rounded-xl p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                              {shift.openCashComment}
                            </span>
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-1">
                        <p className="text-sm font-bold text-green-700">{shift.openCash.toLocaleString()} ₽</p>
                        {/* Admin comment button */}
                        <button
                          onClick={() => setCommentEdit({ shiftId: shift.id, value: shift.openCashComment || "" })}
                          className="ml-auto text-xs text-gray-400 hover:text-yellow-500 transition-colors"
                          title="Добавить комментарий"
                        >✎</button>
                      </div>
                    </div>

                    {/* Close cash */}
                    <div className={`rounded-xl px-3 py-2 ${shift.closeCash !== undefined ? "bg-orange-50" : "bg-gray-50"}`}>
                      <p className="text-xs text-orange-400 mb-0.5 flex items-center gap-1"><DollarSign className="w-3 h-3" />Касса при уходе</p>
                      <p className="text-sm font-bold text-orange-700">{shift.closeCash !== undefined ? `${shift.closeCash.toLocaleString()} ₽` : "—"}</p>
                    </div>

                    {/* Close time */}
                    <div className={`rounded-xl px-3 py-2 ${shift.closeTime ? "bg-purple-50" : "bg-gray-50"}`}>
                      <p className="text-xs text-purple-400 mb-0.5 flex items-center gap-1"><Clock className="w-3 h-3" />Ушёл</p>
                      <p className="text-sm font-bold text-purple-700">{shift.closeTime || "—"}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Comment modal */}
        {commentEdit && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10 rounded-2xl">
            <div className="bg-white rounded-2xl shadow-xl p-5 w-72">
              <p className="text-sm font-semibold text-gray-800 mb-3">Комментарий администратора</p>
              <textarea
                value={commentEdit.value}
                onChange={e => setCommentEdit(c => c ? { ...c, value: e.target.value } : null)}
                rows={3}
                placeholder="Введите комментарий к кассе..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 resize-none"
                autoFocus
              />
              <div className="flex gap-2 mt-3">
                <button onClick={() => setCommentEdit(null)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
                <button onClick={() => { onAddComment(commentEdit.shiftId, commentEdit.value); setCommentEdit(null); }}
                  className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">Сохранить</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shift Handover Modal (п.6 — список сотрудников) ───────────
function ShiftHandoverModal({ employees, shifts, onClose, onUpdateShifts }: {
  employees: Employee[];
  shifts: ShiftRecord[];
  onClose: () => void;
  onUpdateShifts: (s: ShiftRecord[]) => void;
}) {
  const [selected, setSelected] = useState<Employee | null>(null);
  const active = employees.filter(e => !e.isArchived);

  const handleAddComment = (shiftId: string, comment: string) => {
    const updated = shifts.map(s => s.id === shiftId ? { ...s, openCashComment: comment } : s);
    onUpdateShifts(updated);
  };

  if (selected) {
    return <ShiftAnalyticsModal emp={selected} shifts={shifts} onClose={() => setSelected(null)} onAddComment={handleAddComment} />;
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-blue-500" />
            <p className="font-semibold text-gray-900">Пересменка</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3">
          {active.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              Нет активных сотрудников
            </div>
          ) : (
            <div className="space-y-1">
              {active.map(emp => {
                const today = new Date().toISOString().slice(0, 10);
                const todayShift = shifts.find(s => s.employeeId === emp.id && s.date === today);
                return (
                  <div key={emp.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: emp.color }}>
                      {emp.name.slice(0,1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{emp.name}</p>
                      {todayShift ? (
                        <p className="text-xs text-green-500">Смена открыта · {todayShift.loginTime}</p>
                      ) : (
                        <p className="text-xs text-gray-400">Нет открытой смены сегодня</p>
                      )}
                    </div>
                    <button
                      onClick={() => setSelected(emp)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors flex-shrink-0"
                    >
                      Выбрать
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Settings View ────────────────────────────────────────
export function SettingsView({ touchSettings, holidays, onChangeTouch, onChangeHolidays, onOpenBlacklist, onOpenYClients, onBackup, onRestore, maxDailyCommTasks = 50, onChangeMaxDailyCommTasks }: SettingsViewProps) {
  // Touch settings local state
  const [localTouch, setLocalTouch] = useState<TouchSetting[]>(() => {
    const saved = touchSettings ?? defaultTouchSettings();
    return saved.length ? saved : defaultTouchSettings();
  });

  const [localHolidays, setLocalHolidays] = useState<HolidaySetting[]>(
    () => (holidays ?? []).length ? holidays : defaultHolidays()
  );

  const [newDay, setNewDay] = useState("");
  const [saved, setSaved] = useState(false);
  const [touchOpen, setTouchOpen] = useState(true);
  const [holidaysOpen, setHolidaysOpen] = useState(true);

  // Employees
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
  const [scheduleEmp, setScheduleEmp] = useState<Employee | null>(null);
  const [handoverOpen, setHandoverOpen] = useState(false);

  useEffect(() => {
    fetch("/api/employees").then(r => r.ok ? r.json() : []).then(setEmployees).catch(() => {});
    fetch("/api/shifts").then(r => r.ok ? r.json() : []).then(setShifts).catch(() => {});
  }, []);

  const handleUpdateShifts = async (updated: ShiftRecord[]) => {
    setShifts(updated);
    try {
      await fetch("/api/shifts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
    } catch {}
  };

  const defaultDayNums = new Set(DEFAULT_TOUCH_DAYS);
  const customDays = localTouch.filter(s => !defaultDayNums.has(s.day));

  const toggleTouch = (day: number) =>
    setLocalTouch(p => p.map(s => s.day === day ? { ...s, enabled: !s.enabled } : s));

  const setTouchMsg = (day: number, msg: string) =>
    setLocalTouch(p => p.map(s => s.day === day ? { ...s, message: msg } : s));

  const deleteCustomDay = (day: number) =>
    setLocalTouch(p => p.filter(s => s.day !== day));

  const addCustomDay = () => {
    const d = parseInt(newDay);
    if (!d || d < 1 || d > 3650) return;
    if (localTouch.find(s => s.day === d)) { setNewDay(""); return; }
    setLocalTouch(p => [...p, { day: d, enabled: true, message: "" }].sort((a, b) => a.day - b.day));
    setNewDay("");
  };

  const updateHoliday = (id: string, updated: HolidaySetting) =>
    setLocalHolidays(p => p.map(h => h.id === id ? updated : h));

  const deleteHoliday = (id: string) =>
    setLocalHolidays(p => p.filter(h => h.id !== id));

  const addHoliday = () =>
    setLocalHolidays(p => [...p, { id: genId(), date: "", name: "", message: "", enabled: true }]);

  const handleSave = () => {
    onChangeTouch(localTouch);
    onChangeHolidays(localHolidays);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setLocalTouch(defaultTouchSettings());
    setLocalHolidays(defaultHolidays());
  };

  const enabledTouchCount = localTouch.filter(s => s.enabled).length;
  const enabledHolidayCount = localHolidays.filter(h => h.enabled).length;

  // Separate default and custom touch days
  const defaultTouchRows = localTouch.filter(s => defaultDayNums.has(s.day));
  const customTouchRows = localTouch.filter(s => !defaultDayNums.has(s.day));

  return (
    <>
    <div className="flex-1 overflow-auto bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-gray-900 font-bold text-lg flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-500" />
              Настройки кабинета
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {enabledTouchCount} касаний активно · {enabledHolidayCount} праздников активно
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <RotateCcw className="w-3.5 h-3.5" />По умолчанию
            </button>
            <button onClick={handleSave}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                saved ? "bg-green-500 text-white" : "bg-blue-500 text-white hover:bg-blue-600"
              }`}>
              {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              {saved ? "Сохранено!" : "Сохранить"}
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 max-w-4xl mx-auto space-y-6">

        {/* ══ SECTION 1: Touch settings ══════════════════════════ */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Section header */}
          <button
            onClick={() => setTouchOpen(p => !p)}
            className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500 flex items-center justify-center shadow-sm">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Касания при импорте базы</p>
                <p className="text-xs text-gray-500">
                  Автозадачи на обзвон — {enabledTouchCount} из {localTouch.length} активно
                </p>
              </div>
            </div>
            {touchOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {touchOpen && (
            <>
              {/* Info */}
              <div className="mx-4 mt-4 mb-2 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2">
                <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  При импорте CSV с телефонами, для каждого контакта создаются задачи в указанные дни.
                  Отмеченные галочкой дни активны. Переменные:{" "}
                  <code className="bg-blue-100 px-1 rounded">{"{{name}}"}</code> — имя,{" "}
                  <code className="bg-blue-100 px-1 rounded">{"{{phone}}"}</code> — телефон.
                </p>
              </div>

              {/* Default days */}
              <div className="px-4 py-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Стандартные дни</p>
              </div>
              <div className="divide-y divide-gray-50">
                {defaultTouchRows.map(s => (
                  <TouchRow
                    key={s.day} s={s}
                    onToggle={() => toggleTouch(s.day)}
                    onMessage={v => setTouchMsg(s.day, v)}
                    onDelete={() => deleteCustomDay(s.day)}
                  />
                ))}
              </div>

              {/* Custom days */}
              {customTouchRows.length > 0 && (
                <>
                  <div className="px-4 py-2 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Свои дни</p>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {customTouchRows.map(s => (
                      <TouchRow
                        key={s.day} s={s}
                        onToggle={() => toggleTouch(s.day)}
                        onMessage={v => setTouchMsg(s.day, v)}
                        onDelete={() => deleteCustomDay(s.day)}
                        isCustom
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Add custom day */}
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center gap-2">
                <input
                  type="number"
                  min={1} max={3650}
                  value={newDay}
                  onChange={e => setNewDay(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") addCustomDay(); }}
                  placeholder="Добавить день (число)"
                  className="flex-1 max-w-xs px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-blue-400 transition-all"
                />
                <button
                  onClick={addCustomDay}
                  disabled={!newDay}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />Добавить
                </button>
              </div>
            </>
          )}
        </div>

        {/* ══ SECTION 2: Holidays ════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <button
            onClick={() => setHolidaysOpen(p => !p)}
            className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-50 to-yellow-50 hover:from-orange-100 hover:to-yellow-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-400 flex items-center justify-center shadow-sm">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Праздничные дни</p>
                <p className="text-xs text-gray-500">
                  Поздравления клиентам — {enabledHolidayCount} из {localHolidays.length} активно
                </p>
              </div>
            </div>
            {holidaysOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {holidaysOpen && (
            <>
              {/* Info */}
              <div className="mx-4 mt-4 mb-2 px-4 py-3 bg-orange-50 border border-orange-100 rounded-xl flex gap-2">
                <Info className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-orange-700 leading-relaxed">
                  В указанные праздники для всех активных клиентов CRM автоматически создаются задачи-поздравления.
                  Формат даты: <code className="bg-orange-100 px-1 rounded">ММ-ДД</code> (ежегодно) или{" "}
                  <code className="bg-orange-100 px-1 rounded">ГГГГ-ММ-ДД</code> (конкретный год).
                </p>
              </div>

              {/* Holidays list */}
              {localHolidays.length === 0 ? (
                <div className="px-5 py-8 text-center text-gray-400 text-sm">
                  Праздники не добавлены. Нажмите «+» чтобы добавить.
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {localHolidays.map(h => (
                    <HolidayRow
                      key={h.id}
                      h={h}
                      onChange={updated => updateHoliday(h.id, updated)}
                      onDelete={() => deleteHoliday(h.id)}
                    />
                  ))}
                </div>
              )}

              {/* Add holiday button */}
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
                <button
                  onClick={addHoliday}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-400 text-white text-sm font-medium hover:bg-orange-500 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />Добавить праздник
                </button>
              </div>
            </>
          )}
        </div>

        {/* Daily comm limit */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
              <span className="text-lg">📊</span>
            </div>
            <div>
              <p className="font-semibold text-gray-800">Лимит коммуникаций в день</p>
              <p className="text-xs text-gray-400">Макс. задач-звонков на один день при импорте</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number" min="1" max="500" value={maxDailyCommTasks}
              onChange={e => onChangeMaxDailyCommTasks?.(Math.max(1, Math.min(500, Number(e.target.value))))}
              className="w-24 px-3 py-2 rounded-xl border border-gray-200 text-sm text-center font-semibold outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-200"
            />
            <span className="text-sm text-gray-500">задач/день</span>
          </div>
          <p className="text-xs text-orange-500 mt-2.5 bg-orange-50 px-3 py-2 rounded-xl">
            ⚠️ Праздничные задачи добавляются сверх лимита. При превышении остаток переносится на следующие дни.
          </p>
        </div>

        <p className="text-xs text-gray-400 text-center pb-4">
          Настройки применяются к <strong>новым</strong> импортам. Уже созданные задачи не изменяются.
        </p>

        {/* Employees block (п.4) */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              <p className="font-semibold text-gray-800">Сотрудники</p>
            </div>
            <button
              onClick={() => setHandoverOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium rounded-xl transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Пересменка
            </button>
          </div>

          {employees.filter(e => !e.isArchived).length === 0 ? (
            <div className="px-5 py-6 text-center text-sm text-gray-400">
              Сотрудники не добавлены. Добавьте их в панели управляющего.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {employees.filter(e => !e.isArchived).map(emp => (
                <div key={emp.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: emp.color }}>
                    {emp.name.slice(0,1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{emp.name}</p>
                    <p className="text-xs text-gray-400">{emp.role === "admin" ? "Администратор" : "Сотрудник"}</p>
                  </div>
                  <button
                    onClick={() => setScheduleEmp(emp)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 text-xs rounded-xl transition-colors flex-shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    График
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Backup / Restore */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm divide-y divide-gray-100">
          <button onClick={onBackup}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
              <span className="text-lg">💾</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Сохранить бэкап</p>
              <p className="text-xs text-gray-400">Скачать все данные в файл .json</p>
            </div>
            <span className="text-gray-300">↓</span>
          </button>
          <button onClick={onRestore}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
              <span className="text-lg">📂</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Восстановить из бэкапа</p>
              <p className="text-xs text-gray-400">Загрузить данные из файла .json</p>
            </div>
            <span className="text-gray-300">↑</span>
          </button>
        </div>

        {/* Blacklist + YClients links */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm divide-y divide-gray-100">
          <button
            onClick={onOpenBlacklist}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center">
              <span className="text-lg">🚫</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">Чёрный список</p>
              <p className="text-xs text-gray-400">Контакты, перенесённые в чёрный список</p>
            </div>
            <span className="text-gray-300">→</span>
          </button>
          <button
            onClick={onOpenYClients}
            className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center">
              <span className="text-sm font-black text-violet-600">YC</span>
            </div>
            <div className="text-left flex-1">
              <p className="font-semibold text-gray-800">YClients</p>
              <p className="text-xs text-gray-400">Синхронизация клиентов из YClients</p>
            </div>
            <span className="text-gray-300">→</span>
          </button>
        </div>
      </div>
    </div>

    {scheduleEmp && (
      <WorkScheduleModal emp={scheduleEmp} onClose={() => setScheduleEmp(null)} />
    )}
    {handoverOpen && (
      <ShiftHandoverModal
        employees={employees}
        shifts={shifts}
        onClose={() => setHandoverOpen(false)}
        onUpdateShifts={handleUpdateShifts}
      />
    )}
  </>
  );
}
