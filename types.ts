
export type TeacherName = 'Cao Thị Vân' | 'Nguyễn Thị Trúc Linh' | 'Nguyễn Hồng Hiển' | 'Nguyễn Duy Linh';
export type GradeLevel = '10' | '11' | '12';
export type Session = 'Sáng' | 'Chiều';
export type PeriodTKB = 'Tiết 1' | 'Tiết 2' | 'Tiết 3' | 'Tiết 4' | 'Tiết 5';

export interface Lesson {
  id: string;
  name: string;
  ppct: string;
}

export interface TeachingEntry {
  id: string;
  teacher: TeacherName;
  grade: GradeLevel;
  className: string;
  lessonName: string;
  ppct: string;
  date: string;
  session: Session;
  periodTkb: PeriodTKB;
  createdAt: number;
}

export interface TeacherConfig {
  name: TeacherName;
  classes: string[];
}

export interface GradeConfig {
  grade: GradeLevel;
  lessons: Lesson[];
}
