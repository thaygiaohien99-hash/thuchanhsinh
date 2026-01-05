
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Save, 
  Trash2, 
  Calendar, 
  User, 
  BookOpen, 
  Clock, 
  GraduationCap, 
  Download, 
  X, 
  ClipboardList, 
  Settings, 
  Link as LinkIcon, 
  CheckCircle2, 
  AlertCircle,
  RefreshCcw
} from 'lucide-react';
import { TEACHERS, GRADES, SESSIONS, PERIODS_TKB } from './constants';
import { TeachingEntry, TeacherName, GradeLevel, Session, PeriodTKB } from './types';

const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz5JwMgPJclX-L-GUYimhZtJ3ugCs85iwQ4YxJHoiEufjKUYt75shHX-e2k9BeTlPJhHw/exec';

const App: React.FC = () => {
  // Form State
  const [teacher, setTeacher] = useState<TeacherName>(TEACHERS[0].name);
  const [grade, setGrade] = useState<GradeLevel>('10');
  const [className, setClassName] = useState<string>('');
  const [lessonId, setLessonId] = useState<string>('');
  const [ppct, setPpct] = useState<string>('');
  
  // State cho Ngày dạy (Dạng dd/mm/yyyy)
  const initialDate = () => {
    const now = new Date();
    const d = now.getDate().toString().padStart(2, '0');
    const m = (now.getMonth() + 1).toString().padStart(2, '0');
    const y = now.getFullYear();
    return `${d}/${m}/${y}`;
  };
  const [dateInput, setDateInput] = useState<string>(initialDate());

  const [session, setSession] = useState<Session>('Sáng');
  const [periodTkb, setPeriodTkb] = useState<PeriodTKB>('Tiết 1');

  // Load entries from localStorage on init
  const [entries, setEntries] = useState<TeachingEntry[]>(() => {
    const saved = localStorage.getItem('biolab_entries');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [scriptUrl, setScriptUrl] = useState<string>(() => localStorage.getItem('biolab_script_url') || DEFAULT_SCRIPT_URL);

  // Sync entries and settings to localStorage
  useEffect(() => {
    localStorage.setItem('biolab_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem('biolab_script_url', scriptUrl);
  }, [scriptUrl]);

  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => setShowSuccessToast(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);

  const classOptions = useMemo(() => {
    const teacherData = TEACHERS.find(t => t.name === teacher);
    if (!teacherData) return [];
    return teacherData.classes.filter(c => c.startsWith(grade));
  }, [teacher, grade]);

  const lessonOptions = useMemo(() => {
    return GRADES.find(g => g.grade === grade)?.lessons || [];
  }, [grade]);

  const selectedLesson = useMemo(() => {
    return lessonOptions.find(l => l.id === lessonId);
  }, [lessonId, lessonOptions]);

  useEffect(() => {
    if (selectedLesson) {
      setPpct(selectedLesson.ppct);
    }
  }, [selectedLesson]);

  useEffect(() => {
    if (classOptions.length > 0 && !classOptions.includes(className)) {
      setClassName(classOptions[0]);
    } else if (classOptions.length === 0) {
      setClassName('');
    }
  }, [classOptions, className]);

  useEffect(() => {
    const validIds = lessonOptions.map(l => l.id);
    if (validIds.length > 0 && !validIds.includes(lessonId)) {
      setLessonId(validIds[0]);
    } else if (validIds.length === 0) {
      setLessonId('');
    }
  }, [lessonOptions, lessonId]);

  // Hàm xử lý nhập liệu ngày tháng tự động chèn dấu /
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ''); // Chỉ lấy số
    if (val.length > 8) val = val.slice(0, 8);
    
    let formatted = val;
    if (val.length > 2 && val.length <= 4) {
      formatted = `${val.slice(0, 2)}/${val.slice(2)}`;
    } else if (val.length > 4) {
      formatted = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`;
    }
    setDateInput(formatted);
  };

  const handleAddEntry = () => {
    if (!selectedLesson || !className) {
      alert("Vui lòng kiểm tra lại thông tin (Lớp hoặc Bài học không hợp lệ)");
      return;
    }

    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dateRegex.test(dateInput)) {
      alert("Định dạng ngày không hợp lệ. Vui lòng nhập theo dạng dd/mm/yyyy");
      return;
    }

    const newEntry: TeachingEntry = {
      id: Math.random().toString(36).substr(2, 9),
      teacher,
      grade,
      className,
      lessonName: selectedLesson.name,
      ppct: ppct,
      date: dateInput,
      session,
      periodTkb,
      createdAt: Date.now()
    };

    setEntries([newEntry, ...entries]);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  const handleClearAll = () => {
    if (entries.length === 0) return;
    const confirmDelete = window.confirm("Thầy/Cô có chắc chắn muốn xóa TOÀN BỘ danh sách tiết dạy hiện tại không? Dữ liệu này sẽ không thể khôi phục.");
    if (confirmDelete) {
      setEntries([]);
    }
  };

  const handleSave = async () => {
    if (entries.length === 0) {
      alert("Vui lòng thêm ít nhất một tiết dạy.");
      return;
    }
    
    setLoading(true);

    try {
      if (scriptUrl) {
        await fetch(scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entries),
        });
        setShowSuccessToast(true);
        // Tùy chọn: Xóa danh sách sau khi lưu thành công? 
        // setEntries([]); 
      } else {
        alert("Vui lòng cấu hình URL Script trước khi lưu.");
      }
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      alert("Lỗi kết nối. Vui lòng kiểm tra lại URL Script.");
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const headers = ["STT", "Giáo viên", "Khối", "Lớp dạy", "Tên Bài Học", "Tiết PPCT", "Ngày dạy", "Buổi", "Tiết TKB"];
    const rows = entries.map((e, i) => [
      i + 1, e.teacher, e.grade, e.className, e.lessonName, e.ppct, e.date, e.session, e.periodTkb
    ]);
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers, ...rows].map(r => r.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "thong_ke_tiet_day.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const appsScriptCode = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  data.forEach(function(row) {
    sheet.appendRow([new Date(), row.teacher, row.grade, row.className, row.lessonName, row.ppct, row.date, row.session, row.periodTkb]);
  });
  return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
}`.trim();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 relative font-sans">
      {/* Centered Large Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="flex flex-col items-center gap-8 animate-in zoom-in duration-500">
            <div className="relative">
              <div className="w-24 h-24 border-8 border-red-100 border-t-red-800 rounded-full animate-spin"></div>
              <Save className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-red-800 w-8 h-8" />
            </div>
            <h2 className="text-3xl md:text-6xl font-black text-red-900 uppercase tracking-tighter drop-shadow-sm text-center px-6 animate-pulse">
              Đang lưu, vui lòng chờ...
            </h2>
            <div className="w-48 h-1.5 bg-red-100 rounded-full overflow-hidden">
              <div className="h-full bg-red-800 animate-progress origin-left"></div>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-4 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="bg-white border border-emerald-100 shadow-xl rounded-2xl p-4 md:px-8 flex items-center gap-3 text-emerald-800 font-bold">
            <CheckCircle2 className="text-emerald-500 shrink-0" size={24} />
            <p className="text-sm md:text-lg leading-tight">Tiết Dạy Của Thầy/Cô đã được ghi nhận. Xin cảm ơn!</p>
            <button onClick={() => setShowSuccessToast(false)} className="ml-auto text-slate-300">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-emerald-700 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="bg-white p-1.5 md:p-2 rounded-lg">
              <BookOpen className="text-emerald-700 w-5 h-5 md:w-7 md:h-7" />
            </div>
            <div>
              <h1 className="text-base md:text-xl font-bold leading-none">Thống Kê Thực Hành</h1>
              <p className="hidden md:block text-emerald-100 text-xs mt-1">Hệ thống quản lý chuyên môn Sinh Học</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 md:gap-2">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={downloadCSV}
              disabled={entries.length === 0}
              className="flex items-center gap-1 md:gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold transition-all"
            >
              <Download size={16} className="md:w-4 md:h-4" /> <span className="hidden sm:inline">Xuất CSV</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        {/* Cột Nhập Liệu - Sticky */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 z-30">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center gap-2 text-slate-800 font-bold">
              <Plus size={18} className="text-emerald-600" /> 
              <span className="text-sm md:text-base">Nhập Thông Tin Tiết Dạy</span>
            </div>
            
            <div className="p-5 space-y-4">
              {/* Giáo viên */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                  <User size={12} /> Giáo viên
                </label>
                <select value={teacher} onChange={(e) => setTeacher(e.target.value as TeacherName)} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer font-medium">
                  {TEACHERS.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                </select>
              </div>

              {/* Khối & Lớp */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                    <GraduationCap size={12} /> Khối
                  </label>
                  <select value={grade} onChange={(e) => setGrade(e.target.value as GradeLevel)} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer">
                    <option value="10">10</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider">Lớp dạy</label>
                  <select value={className} onChange={(e) => setClassName(e.target.value)} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer">
                    {classOptions.length > 0 ? (
                      classOptions.map(c => <option key={c} value={c}>{c}</option>)
                    ) : (
                      <option disabled value="">Không có lớp</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Bài học & PPCT */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                    <BookOpen size={12} /> Bài Học
                  </label>
                  <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} className="w-full min-h-[44px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer">
                    {lessonOptions.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                    <ClipboardList size={12} /> Tiết PPCT
                  </label>
                  <input 
                    type="text"
                    inputMode="numeric"
                    value={ppct}
                    onChange={(e) => setPpct(e.target.value.replace(/\D/g, ''))}
                    className="w-full h-11 flex items-center px-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 font-black text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Nhập số"
                  />
                </div>
              </div>

              {/* Ngày dạy - Sized to match PPCT Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={12} /> Ngày dạy
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    placeholder="dd/mm/yyyy"
                    value={dateInput}
                    onChange={handleDateChange}
                    className="w-full h-11 px-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-sm font-black text-center outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition-all"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none">
                    <Calendar size={16} />
                  </div>
                </div>
              </div>

              {/* Buổi & Tiết TKB */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider">Buổi</label>
                  <select value={session} onChange={(e) => setSession(e.target.value as Session)} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer">
                    {SESSIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-red-800 uppercase tracking-wider flex items-center gap-1">
                    <Clock size={12} /> Tiết TKB
                  </label>
                  <select value={periodTkb} onChange={(e) => setPeriodTkb(e.target.value as PeriodTKB)} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer">
                    {PERIODS_TKB.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              {/* Nút bấm */}
              <div className="pt-4 flex flex-col gap-3">
                <button 
                  onClick={handleAddEntry} 
                  className="w-full h-12 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95"
                >
                  <Plus size={20} /> Thêm Tiết Dạy
                </button>
                <div className="space-y-2">
                  <button 
                    onClick={handleSave} 
                    disabled={loading || entries.length === 0} 
                    className={`w-full h-12 flex items-center justify-center gap-2 font-bold rounded-xl shadow-lg transition-all active:scale-95 ${scriptUrl ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                  >
                    <Save size={20} /> Lưu Hệ Thống
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cột Danh Sách - Sticky and Scrollable */}
        <div className="lg:col-span-8 lg:sticky lg:top-24 z-20">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full lg:max-h-[calc(100vh-160px)] transition-all duration-500">
            <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between shrink-0">
              <h2 className="text-sm md:text-base font-bold text-slate-800">Danh Sách Tiết Dạy</h2>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleClearAll}
                  disabled={entries.length === 0}
                  className="flex items-center gap-1.5 text-xs font-bold text-rose-500 hover:text-rose-700 disabled:opacity-0 transition-all px-2 py-1 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100"
                >
                  <Trash2 size={14} /> <span>Xóa tất cả</span>
                </button>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] md:text-xs font-black px-3 py-1 rounded-full uppercase">
                  {entries.length} Tiết
                </span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 md:p-0">
              {entries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-slate-300">
                  <div className="p-6 bg-slate-50 rounded-full mb-4">
                    <BookOpen size={40} className="opacity-20" />
                  </div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">Chưa có tiết dạy nào được thêm.</p>
                </div>
              ) : (
                <>
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-0">
                      <thead className="sticky top-0 z-20 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest shadow-[0_1px_0_0_rgba(0,0,0,0.05)]">
                        <tr>
                          <th className="px-5 py-4 w-12 text-center">STT</th>
                          <th className="px-5 py-4">Giáo viên</th>
                          <th className="px-5 py-4">Lớp</th>
                          <th className="px-5 py-4">Bài học</th>
                          <th className="px-5 py-4 text-center">PPCT</th>
                          <th className="px-5 py-4">Thời gian</th>
                          <th className="px-5 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {entries.map((entry, index) => (
                          <tr key={entry.id} className="hover:bg-emerald-50 group transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
                            <td className="px-5 py-4 text-xs text-slate-400 text-center font-bold">{index + 1}</td>
                            <td className="px-5 py-4">
                              <div className="text-sm font-bold text-amber-700 group-hover:text-emerald-800 transition-colors">{entry.teacher}</div>
                              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter">Khối {entry.grade}</div>
                            </td>
                            <td className="px-5 py-4">
                              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-1 rounded uppercase tracking-tighter">
                                {entry.className}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="text-sm text-slate-600 font-medium truncate max-w-[180px]" title={entry.lessonName}>
                                {entry.lessonName}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-center font-black text-emerald-600 text-xs">{entry.ppct}</td>
                            <td className="px-5 py-4">
                              <div className="text-xs font-bold text-slate-600">{entry.date}</div>
                              <div className="text-[10px] text-slate-400 uppercase font-medium">{entry.session} • {entry.periodTkb}</div>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button onClick={() => handleDeleteEntry(entry.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-100 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="md:hidden space-y-3 p-2">
                    {entries.map((entry, index) => (
                      <div key={entry.id} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm relative overflow-hidden active:scale-[0.98] transition-all animate-in fade-in slide-in-from-bottom-2">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className="bg-slate-100 text-slate-500 text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                              {index + 1}
                            </span>
                            <span className="text-sm font-black text-amber-700">{entry.teacher}</span>
                          </div>
                          <button onClick={() => handleDeleteEntry(entry.id)} className="p-2 -mt-2 -mr-2 text-slate-300 hover:text-rose-500">
                            <Trash2 size={18} />
                          </button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                            Lớp {entry.className}
                          </span>
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                            Tiết PPCT: {entry.ppct}
                          </span>
                        </div>

                        <div className="mb-3 text-sm text-slate-600 font-medium leading-snug">
                          {entry.lessonName}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} /> {entry.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={12} /> {entry.session} • {entry.periodTkb}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            <div className="bg-emerald-600 p-5 md:p-6 flex items-center justify-between text-white">
              <h3 className="text-base md:text-lg font-bold">Cấu hình Google Sheet</h3>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/20 rounded-xl"><X size={24} /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">URL Google Script</label>
                <input 
                  type="url" 
                  placeholder="Dán link Apps Script" 
                  value={scriptUrl} 
                  onChange={(e) => setScriptUrl(e.target.value)} 
                  className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm" 
                />
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <AlertCircle size={14} /> Hướng dẫn nhanh
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  1. Triển khai Apps Script trên Google Sheet của bạn.<br/>
                  2. Chế độ "Ứng dụng web", quyền truy cập "Bất kỳ ai".<br/>
                  3. Dán URL nhận được vào ô phía trên để bắt đầu lưu trữ.
                </p>
                <pre className="bg-slate-900 text-slate-300 p-3 rounded-xl overflow-x-auto text-[9px] max-h-32 font-mono leading-tight">
                  {appsScriptCode}
                </pre>
              </div>
              <button 
                onClick={() => setShowSettings(false)} 
                className="w-full h-14 bg-emerald-600 text-white font-black rounded-2xl shadow-lg transition-all active:scale-95"
              >
                Lưu cấu hình & Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center mt-12 py-8 border-t border-slate-100 text-slate-300 text-[10px] md:text-xs uppercase font-bold tracking-widest shrink-0">
        <p>© {new Date().getFullYear()} THPT • Quản Lý Thực Hành Sinh Học</p>
      </footer>
    </div>
  );
};

export default App;
