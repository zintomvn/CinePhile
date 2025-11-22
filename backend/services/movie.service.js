const MovieModel = require("../models/movie.model");

/**
 * Get all movies with filters and pagination
 * @param {Object} filters - { genre?, country?, year?, sort? }
 * @param {Object} pagination - { page?, limit? }
 * @returns {Promise<Object>} { data: Array, pagination: Object }
 */
const getAll = async (filters = {}, pagination = { page: 1, limit: 10 }) => {
  try {
    const query = {};

    // 1. Xây dựng bộ lọc (Filter)
    // Lọc theo slug của thể loại (vì trong DB lưu category dạng mảng object có slug)
    if (filters.genre) {
      query["category.slug"] = filters.genre;
    }
    // Lọc theo slug quốc gia
    if (filters.country) {
      query["country.slug"] = filters.country;
    }
    // Lọc theo năm
    if (filters.year) {
      query.year = Number(filters.year);
    }
    // Lọc phim bộ/lẻ nếu cần
    if (filters.type) {
      query.type = filters.type;
    }

    // 2. Xây dựng sắp xếp (Sort)
    let sortOptions = { createdAt: -1 }; // Mặc định: Mới nhất lên đầu
    if (filters.sort === "view") {
      sortOptions = { view: -1 };
    } else if (filters.sort === "oldest") {
      sortOptions = { createdAt: 1 };
    }

    // 3. Tính toán phân trang
    const page = Number(pagination.page) || 1;
    const limit = Number(pagination.limit) || 10;
    const skip = (page - 1) * limit;

    // 4. Truy vấn DB
    const movies = await MovieModel.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .select("-episodes"); // Không lấy danh sách tập để nhẹ gánh server

    const total = await MovieModel.countDocuments(query);

    return {
      data: movies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Get movie by ID or Slug
 * @param {string} id - Movie ID or Slug
 * @returns {Promise<Object>} Movie object
 */
const getById = async (id) => {
  try {
    let movie;

    // Kiểm tra nếu id là ObjectID của MongoDB (24 ký tự hex)
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      movie = await MovieModel.findById(id);
    } else {
      // Nếu không phải ID thì tìm theo Slug
      movie = await MovieModel.findOne({ slug: id });
    }

    // Nếu tìm thấy phim -> Tăng view lên 1
    if (movie) {
      movie.view = (movie.view || 0) + 1;
      await movie.save(); // Lưu lại view mới
    }

    return movie;
  } catch (error) {
    throw error;
  }
};

/**
 * Get trending movies (Top Views)
 * @param {number} limit - Limit number of results (default: 10)
 * @returns {Promise<Object>} { data: Array }
 */
const getTrending = async (limit = 10) => {
  try {
    const movies = await MovieModel.find({})
      .sort({ view: -1 }) // Sắp xếp view giảm dần
      .limit(limit)
      .select("name slug thumb_url poster_url view year origin_name");
    
    return { data: movies };
  } catch (error) {
    throw error;
  }
};

/**
 * Get top rated movies
 * @param {number} limit - Limit number of results (default: 10)
 * @returns {Promise<Object>} { data: Array }
 */
const getTopRated = async (limit = 10) => {
  try {
    // Hiện tại chưa có rating user, tạm thời lấy theo View cao nhất
    // Sau này nếu có trường rating thì đổi thành .sort({ rating: -1 })
    const movies = await MovieModel.find({})
      .sort({ view: -1 }) 
      .limit(limit)
      .select("-episodes");

    return { data: movies };
  } catch (error) {
    throw error;
  }
};

/**
 * Get new releases
 * @param {number} limit - Limit number of results (default: 10)
 * @returns {Promise<Object>} { data: Array }
 */
const getNewReleases = async (limit = 10) => {
  try {
    const movies = await MovieModel.find({ status: 'ongoing' }) // Hoặc phim năm hiện tại
      .sort({ updatedAt: -1 }) // Mới cập nhật nhất
      .limit(limit)
      .select("-episodes");

    return { data: movies };
  } catch (error) {
    throw error;
  }
};

/**
 * Get movies by genre
 * @param {string} genre - Genre Slug (vd: hanh-dong)
 * @param {Object} filters - { page?, limit? }
 * @returns {Promise<Object>} { data: Array, pagination: Object }
 */
const getByGenre = async (genre, filters = {}) => {
  try {
    // Tận dụng lại hàm getAll để đỡ viết lại code phân trang
    return await getAll({ genre: genre }, filters);
  } catch (error) {
    throw error;
  }
};

/**
 * Search movies
 * @param {string} queryStr - Search query
 * @param {Object} filters - { page?, limit? }
 * @returns {Promise<Object>} { data: Array, pagination: Object }
 */
const search = async (queryStr, filters = {}) => {
  try {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;
    const skip = (page - 1) * limit;

    // Tìm kiếm gần đúng (Regex) không phân biệt hoa thường
    const searchCondition = {
      $or: [
        { name: { $regex: queryStr, $options: "i" } },
        { origin_name: { $regex: queryStr, $options: "i" } },
        { slug: { $regex: queryStr, $options: "i" } }
      ],
    };

    const movies = await MovieModel.find(searchCondition)
      .skip(skip)
      .limit(limit)
      .select("-episodes");

    const total = await MovieModel.countDocuments(searchCondition);

    return {
      data: movies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

// --- CÁC HÀM DƯỚI ĐÂY TẠM THỜI LÀ PLACEHOLDER (VÌ CHƯA CÓ MODEL COMMENT/USER) ---

const getEpisodes = async (movieId, season) => {
  // Hàm getById đã trả về episodes rồi, nhưng nếu muốn tách riêng thì query ở đây
  const movie = await getById(movieId);
  return { data: movie ? movie.episodes : [] };
};

const getCast = async (movieId) => {
  const movie = await getById(movieId);
  return { data: movie ? movie.actor : [] };
};

const getComments = async (movieId, filters) => {
  // Cần CommentModel
  return { data: [], pagination: {} };
};

const postComment = async (movieId, userId, commentData) => {
  // Cần CommentModel
  return { message: "Chức năng đang phát triển" };
};

const rateMovie = async (movieId, userId, rating) => {
  // Cần logic lưu rating vào User hoặc Movie
  return { message: "Đã đánh giá", rating, movieId };
};

module.exports = {
  getAll,
  getById,
  getTrending,
  getTopRated,
  getNewReleases,
  getByGenre,
  search,
  getEpisodes,
  getCast,
  getComments,
  postComment,
  rateMovie,
};