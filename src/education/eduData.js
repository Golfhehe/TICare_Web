// src/education/eduData.js
export const CATEGORIES = [
  "Tất cả", "Tôn trọng khác biệt", "Hòa nhập lớp học", 
  "Không trêu chọc", "Nhận biết cảm xúc", "Giao tiếp tử tế", 
  "Làm việc nhóm", "Giữ bình tĩnh", "Biết nhờ giúp đỡ", 
  "Trò chơi", "Hoạt động nhóm", "Hình ảnh trực quan"
];

export const GRADES = ["Tất cả", "Mầm non", "Lớp 1", "Lớp 2", "Lớp 3"];

// Dữ liệu mô phỏng cho danh sách học liệu
export const initialMaterials = [
  {
    id: "mat_1",
    title: "Firts test",
    description: "uia",
    grade: "Lớp 1",
    category: "Tài liệu", // Hoặc có thể là list các tag
    author: "User",
    status: "approved", // 'approved', 'pending', 'rejected', 'hidden'
    fileUrl: "#",
    createdAt: "2026-11-28",
    admin_feedback: ""
  },
  {
    id: "mat_2",
    title: "Trò chơi tương tác TIC",
    description: "Game Scratch giúp trẻ giải trí",
    grade: "Lớp 2",
    category: "Trò chơi",
    author: "User",
    status: "pending",
    fileUrl: "#",
    createdAt: "2026-11-29",
    admin_feedback: ""
  }
];
