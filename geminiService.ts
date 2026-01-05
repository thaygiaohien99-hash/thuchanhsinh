
import { GoogleGenAI } from "@google/genai";
import { TeachingEntry } from "./types";

export const generateReport = async (entries: TeachingEntry[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const dataString = entries.map((e, i) => 
    `${i + 1}. GV: ${e.teacher} - Lớp: ${e.className} - Bài: ${e.lessonName} (Tiết PPCT: ${e.ppct}) - Ngày: ${e.date} - ${e.session} - ${e.periodTkb}`
  ).join('\n');

  const prompt = `
  Dưới đây là danh sách các tiết dạy thực hành môn Sinh học đã ghi nhận:
  ${dataString}

  Hãy thực hiện các yêu cầu sau:
  1. Tổng hợp ngắn gọn số lượng tiết dạy của từng giáo viên.
  2. Kiểm tra tính hợp lệ sơ bộ của dữ liệu (ví dụ: các tiết dạy cùng ngày cùng giờ có bị trùng lặp không).
  3. Đưa ra một định dạng JSON chuẩn để có thể dán vào Google Apps Script để lưu trữ.
  4. Viết một đoạn văn ngắn tổng kết hoạt động thực hành này cho tổ chuyên môn.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Không thể khởi tạo báo cáo.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Đã xảy ra lỗi khi xử lý dữ liệu với AI. Vui lòng thử lại.";
  }
};
