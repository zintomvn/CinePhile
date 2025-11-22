const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  // --- THÔNG TIN CƠ BẢN ---
  name: { type: String, required: true, index: true }, // Tên phim (Tiếng Việt)
  slug: { type: String, required: true, unique: true, index: true }, // Slug dùng cho URL
  origin_name: { type: String, required: true }, // Tên gốc (Tiếng Anh/Hàn/Trung...)
  content: { type: String }, // Nội dung mô tả phim
  type: { type: String, required: true, index: true }, // single (lẻ), series (bộ), hoathinh, tvshows
  status: { type: String }, // completed, ongoing
  year: { type: Number, index: true }, // Năm phát hành (để lọc phim mới/cũ)
  
  // --- HÌNH ẢNH ---
  thumb_url: { type: String }, // Ảnh nhỏ (thumbnail)
  poster_url: { type: String }, // Ảnh lớn (poster)

  // --- THÔNG TIN BỔ SUNG (Cái bạn đang thiếu) ---
  time: { type: String }, // Thời lượng (VD: 45 phút/tập)
  quality: { type: String }, // Chất lượng: HD, FHD, CAM...
  lang: { type: String }, // Ngôn ngữ: Vietsub, Thuyết minh...
  
  // Quan trọng: Lưu view để làm chức năng "Top Phim Xem Nhiều"
  view: { type: Number, default: 0 }, 

  // Lưu danh sách diễn viên (mảng chuỗi)
  actor: { type: Array, default: [] }, 
  
  // Lưu danh sách đạo diễn (mảng chuỗi)
  director: { type: Array, default: [] },

  // --- PHÂN LOẠI (Cực quan trọng để lọc) ---
  // API trả về một mảng các object category, ta lưu y chang để dễ xử lý
  category: [
    {
      id: String,
      name: String,
      slug: String
    }
  ],
  
  country: [
    {
      id: String,
      name: String,
      slug: String
    }
  ],
  // -----------------------------------------

  // --- DANH SÁCH TẬP PHIM ---
  episodes: [
    {
      server_name: String,
      items: [
        {
          name: String, // Tập 1, Tập 2...
          slug: String,
          embed: String,
          m3u8: String, // Link streaming
        },
      ],
    },
  ],
}, { timestamps: true }); // Tự động tạo createdAt (ngày thêm) và updatedAt (ngày cập nhật)

// Tạo chỉ mục (Index) cho trường tìm kiếm text (Tên phim, Tên gốc)
movieSchema.index({ name: 'text', origin_name: 'text' });

module.exports = mongoose.model("Movie", movieSchema);