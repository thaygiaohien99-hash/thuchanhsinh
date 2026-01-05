
import { TeacherConfig, GradeConfig, TeacherName, GradeLevel, Session, PeriodTKB } from './types';

export const TEACHERS: TeacherConfig[] = [
  { name: 'Cao Thị Vân', classes: ['10T1', '11T5', '12T5'] },
  { name: 'Nguyễn Thị Trúc Linh', classes: ['10T2', '11T3', '11T6'] },
  { name: 'Nguyễn Hồng Hiển', classes: ['11T7', '12T3', '12T4'] },
  { name: 'Nguyễn Duy Linh', classes: ['10T5', '11T3', '12T6'] },
];

export const GRADES: GradeConfig[] = [
  {
    grade: '10',
    lessons: [
      { id: '10-1', name: 'Bài 6: Các phân tử sinh học', ppct: '13' },
      { id: '10-2', name: 'Bài 7: Tế bào nhân sơ và TB nhân thực', ppct: '15' },
      { id: '10-3', name: 'Bài 8: Cấu trúc tế bào nhân thực', ppct: '21' },
      { id: '10-4', name: 'Bài 9: Trao đổi chất qua màng sinh chất', ppct: '25' },
      { id: '10-5', name: 'Bài 10: Sự chuyển hóa năng lượng và enzyme', ppct: '31' },
    ],
  },
  {
    grade: '11',
    lessons: [
      { id: '11-1', name: 'Bài 3: Thực hành Thí nghiệm trao đổi nước ở thực vật và trồng cây bằng thuỷ canh, khí canh', ppct: '5+6' },
      { id: '11-2', name: 'Bài 5: Thực hành Quan sát lục lạp và tách chiết sắc tố; chứng minh sự hình thành sản phẩm quang hợp', ppct: '10+11' },
      { id: '11-3', name: 'Bài 7: Thực hành Một số thí nghiệm về hô hấp ở thực vật', ppct: '14' },
      { id: '11-4', name: 'Bài 11: Thực hành Tìm hiểu hoạt động của hệ tuần hoàn', ppct: '23+24+25' },
      { id: '11-5', name: 'Bài 16: Thực hành: Cảm ứng ở thực vật', ppct: '34' },
    ],
  },
  {
    grade: '12',
    lessons: [
      { id: '12-1', name: 'Bài 2: Thực hành Tách chiết DNA', ppct: '14+5' },
      { id: '12-2', name: 'Bài 6: Thực hành Quan sát đột biến nhiễm sắc thể; Tìm hiểu tác hại gây đột biến của một số chất độc', ppct: '14+15' },
      { id: '12-3', name: 'Bài 11: Thực hành Thí nghiệm về thường biến ở cây trồng', ppct: '27' },
    ],
  },
];

export const SESSIONS: Session[] = ['Sáng', 'Chiều'];
export const PERIODS_TKB: PeriodTKB[] = ['Tiết 1', 'Tiết 2', 'Tiết 3', 'Tiết 4', 'Tiết 5'];
