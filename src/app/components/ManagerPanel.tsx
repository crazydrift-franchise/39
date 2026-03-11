import { useState, useEffect } from "react";
import {
  Shield, Save, Eye, EyeOff, Plus, Archive, RotateCcw,
  User, Lock, CheckCircle2, Loader2, AlertCircle, X, ChevronDown
} from "lucide-react";
import { Employee, Manager, ASSIGNEE_COLORS } from "./calendarTypes";

function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

type SaveStatus = "idle" | "saving" | "saved" | "error";

// ── Small status pill ──────────────────────────────────────────
function StatusPill({ status }: { status: SaveStatus }) {
  if (status === "idle") return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
      status === "saving" ? "bg-blue-50 text-blue-600" :
      status === "saved"  ? "bg-green-50 text-green-600" :
                            "bg-red-50 text-red-600"
    }`}>
      {status === "saving" && <Loader2 className="w-3 h-3 animate-spin" />}
      {status === "saved"  && <CheckCircle2 className="w-3 h-3" />}
      {status === "error"  && <AlertCircle className="w-3 h-3" />}
      {status === "saving" ? "Сохранение..." : status === "saved" ? "Сохранено" : "Ошибка"}
    </span>
  );
}

// ── Employee Row ───────────────────────────────────────────────
function EmployeeRow({
  emp, onEdit, onArchiveToggle
}: {
  emp: Employee;
  onEdit: (emp: Employee) => void;
  onArchiveToggle: (id: string) => void;
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
      emp.isArchived
        ? "bg-gray-50 border-gray-100 opacity-60"
        : "bg-white border-gray-200 hover:border-blue-200 hover:shadow-sm"
    }`}>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
        style={{ backgroundColor: emp.color }}
      >
        {emp.name.slice(0, 1).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-800 truncate">{emp.name}</span>
          {emp.isArchived && (
            <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">архив</span>
          )}
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${
            emp.role === "admin"
              ? "bg-violet-100 text-violet-600"
              : "bg-blue-50 text-blue-600"
          }`}>
            {emp.role === "admin" ? "Администратор" : "Сотрудник"}
          </span>
        </div>
        <div className="text-xs text-gray-400 mt-0.5">Логин: <span className="font-mono">{emp.login}</span></div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(emp)}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
        >
          Изменить
        </button>
        <button
          onClick={() => onArchiveToggle(emp.id)}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
            emp.isArchived
              ? "border-green-200 text-green-600 hover:bg-green-50"
              : "border-orange-200 text-orange-600 hover:bg-orange-50"
          }`}
        >
          {emp.isArchived ? "Восстановить" : "Архивировать"}
        </button>
      </div>
    </div>
  );
}

// ── Employee Form Modal ────────────────────────────────────────
function EmployeeModal({
  emp, onSave, onClose, existingLogins
}: {
  emp: Employee | null;
  onSave: (emp: Employee) => void;
  onClose: () => void;
  existingLogins: string[];
}) {
  const isNew = !emp;
  const [name, setName]         = useState(emp?.name ?? "");
  const [login, setLogin]       = useState(emp?.login ?? "");
  const [password, setPassword] = useState(emp?.password ?? "");
  const [role, setRole]         = useState<Employee["role"]>(emp?.role ?? "employee");
  const [showPw, setShowPw]     = useState(false);
  const [errors, setErrors]     = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Введите ФИО";
    if (!login.trim()) e.login = "Введите логин";
    else if (login === "manager") e.login = "Логин 'manager' зарезервирован";
    else if (isNew && existingLogins.includes(login.trim())) e.login = "Этот логин уже занят";
    if (!password.trim()) e.password = "Введите пароль";
    else if (password.length < 4) e.password = "Минимум 4 символа";
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const color = emp?.color ?? ASSIGNEE_COLORS[Math.floor(Math.random() * ASSIGNEE_COLORS.length)];
    onSave({
      id: emp?.id ?? genId(),
      name: name.trim(),
      login: login.trim(),
      password,
      role,
      isArchived: emp?.isArchived ?? false,
      color,
      createdAt: emp?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{isNew ? "Новый сотрудник" : "Изменить сотрудника"}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* ФИО */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ФИО</label>
            <input
              value={name}
              onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: "" })); }}
              placeholder="Иванов Иван Иванович"
              className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                errors.name ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:bg-white"
              }`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Логин */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Логин</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={login}
                onChange={e => { setLogin(e.target.value); setErrors(p => ({ ...p, login: "" })); }}
                placeholder="ivanov"
                disabled={!isNew}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  !isNew ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" :
                  errors.login ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:bg-white"
                }`}
              />
            </div>
            {errors.login && <p className="text-xs text-red-500 mt-1">{errors.login}</p>}
            {!isNew && <p className="text-xs text-gray-400 mt-1">Логин нельзя изменить</p>}
          </div>

          {/* Пароль */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: "" })); }}
                placeholder="Минимум 4 символа"
                className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm outline-none transition-all ${
                  errors.password ? "border-red-300 bg-red-50" : "border-gray-200 bg-gray-50 focus:border-blue-400 focus:bg-white"
                }`}
              />
              <button onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          {/* Роль */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Роль</label>
            <div className="relative">
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <select
                value={role}
                onChange={e => setRole(e.target.value as Employee["role"])}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all appearance-none"
              >
                <option value="employee">Сотрудник</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Отмена
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Save className="w-4 h-4" />
            {isNew ? "Создать" : "Сохранить"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ManagerPanel ──────────────────────────────────────────
export function ManagerPanel() {
  const [employees, setEmployees]   = useState<Employee[]>([]);
  const [manager, setManager]       = useState<Manager>({ name: "", password: "admin" });
  const [loading, setLoading]       = useState(true);

  const [managerName, setManagerName]       = useState("");
  const [managerPw, setManagerPw]           = useState("");
  const [managerPwConfirm, setManagerPwConfirm] = useState("");
  const [showManagerPw, setShowManagerPw]   = useState(false);
  const [managerStatus, setManagerStatus]   = useState<SaveStatus>("idle");
  const [managerError, setManagerError]     = useState("");

  const [editEmp, setEditEmp]       = useState<Employee | null | "new">(null);
  const [empStatus, setEmpStatus]   = useState<SaveStatus>("idle");
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/employees").then(r => r.json()),
      fetch("/api/manager").then(r => r.json()),
    ]).then(([emps, mgr]) => {
      setEmployees(emps || []);
      setManager(mgr || { name: "", password: "admin" });
      setManagerName(mgr?.name || "");
    }).finally(() => setLoading(false));
  }, []);

  // ── Save manager ──────────────────────────────────────────────
  const saveManager = async () => {
    if (managerPw && managerPw !== managerPwConfirm) {
      setManagerError("Пароли не совпадают");
      return;
    }
    setManagerError("");
    setManagerStatus("saving");
    const updated: Manager = {
      name: managerName.trim(),
      password: managerPw || manager.password,
    };
    try {
      await fetch("/api/manager", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      setManager(updated);
      setManagerPw(""); setManagerPwConfirm("");
      setManagerStatus("saved");
    } catch { setManagerStatus("error"); }
    setTimeout(() => setManagerStatus("idle"), 2500);
  };

  // ── Save employees ─────────────────────────────────────────────
  const saveEmployees = async (list: Employee[]) => {
    setEmpStatus("saving");
    try {
      await fetch("/api/employees", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(list),
      });
      setEmpStatus("saved");
    } catch { setEmpStatus("error"); }
    setTimeout(() => setEmpStatus("idle"), 2500);
  };

  const handleEmployeeSave = (emp: Employee) => {
    const list = editEmp === "new"
      ? [...employees, emp]
      : employees.map(e => e.id === emp.id ? emp : e);
    setEmployees(list);
    saveEmployees(list);
    setEditEmp(null);
  };

  const toggleArchive = (id: string) => {
    const list = employees.map(e => e.id === id ? { ...e, isArchived: !e.isArchived } : e);
    setEmployees(list);
    saveEmployees(list);
  };

  const visible = employees.filter(e => showArchived ? e.isArchived : !e.isArchived);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-lg shadow-violet-200">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Панель управляющего</h1>
            <p className="text-sm text-gray-500">Настройки системы и сотрудники</p>
          </div>
        </div>

        {/* ── Manager Info ────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Данные управляющего</h2>
            <StatusPill status={managerStatus} />
          </div>
          <div className="p-6 space-y-4">
            {/* ФИО */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">ФИО управляющего</label>
              <input
                value={managerName}
                onChange={e => setManagerName(e.target.value)}
                placeholder="Введите ваше ФИО"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all"
              />
              <p className="text-xs text-gray-400 mt-1">Будет отображаться как «Управляющий» в списках ответственных</p>
            </div>

            {/* Смена пароля */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Новый пароль</label>
                <div className="relative">
                  <input
                    type={showManagerPw ? "text" : "password"}
                    value={managerPw}
                    onChange={e => { setManagerPw(e.target.value); setManagerError(""); }}
                    placeholder="Оставьте пустым"
                    className="w-full pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all"
                  />
                  <button onClick={() => setShowManagerPw(p => !p)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                    {showManagerPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Повторите пароль</label>
                <input
                  type={showManagerPw ? "text" : "password"}
                  value={managerPwConfirm}
                  onChange={e => { setManagerPwConfirm(e.target.value); setManagerError(""); }}
                  placeholder="Подтверждение"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all"
                />
              </div>
            </div>

            {managerError && (
              <p className="text-sm text-red-500 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />{managerError}
              </p>
            )}

            <button
              onClick={saveManager}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-colors"
            >
              <Save className="w-4 h-4" />Сохранить
            </button>
          </div>
        </div>

        {/* ── Employees ────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-gray-800">Сотрудники</h2>
              <StatusPill status={empStatus} />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowArchived(p => !p)}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  showArchived
                    ? "bg-orange-50 border-orange-200 text-orange-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                {showArchived ? "Показать активных" : "Архив"}
              </button>
              <button
                onClick={() => setEditEmp("new")}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Добавить
              </button>
            </div>
          </div>

          <div className="p-4 space-y-2">
            {visible.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <User className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">{showArchived ? "Нет архивных сотрудников" : "Сотрудников пока нет"}</p>
                {!showArchived && (
                  <button
                    onClick={() => setEditEmp("new")}
                    className="mt-3 text-sm text-blue-600 hover:underline"
                  >
                    Добавить первого сотрудника
                  </button>
                )}
              </div>
            ) : (
              visible.map(emp => (
                <EmployeeRow
                  key={emp.id}
                  emp={emp}
                  onEdit={e => setEditEmp(e)}
                  onArchiveToggle={toggleArchive}
                />
              ))
            )}
          </div>
        </div>

        {/* Return hint */}
        <p className="text-center text-xs text-gray-400">
          Для возврата в приложение — войдите через экран входа
        </p>
      </div>

      {/* Employee Modal */}
      {editEmp !== null && (
        <EmployeeModal
          emp={editEmp === "new" ? null : editEmp}
          onSave={handleEmployeeSave}
          onClose={() => setEditEmp(null)}
          existingLogins={employees.map(e => e.login)}
        />
      )}
    </div>
  );
}
