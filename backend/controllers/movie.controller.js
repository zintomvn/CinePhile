// backend/controllers/movie.controller.js
const movieService = require("../services/movie.service");

/**
 * GET /movies
 * Get all movies with filters and pagination
 */
const getAll = async (req, res) => {
  try {
    // Lấy các tham số từ URL: ?page=1&limit=10&genre=hanh-dong...
    const filters = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      genre: req.query.genre,
      country: req.query.country,
      year: req.query.year,
      sort: req.query.sort, // view, latest, old...
    };

    const result = await movieService.getAllMovies(filters);
    return res.status(200).json({ status: "success", ...result });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/:slug (Lưu ý: Nên dùng slug thay vì ID cho URL đẹp)
 */
const getById = async (req, res) => {
  try {
    // Dù bạn đặt tên biến là id, nhưng thực tế ta thường truyền slug
    const { id } = req.params; 
    const movie = await movieService.getMovieBySlugOrId(id);

    if (!movie) {
      return res.status(404).json({ status: "error", message: "Phim không tồn tại" });
    }
    return res.status(200).json({ status: "success", data: movie });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/trending/now
 */
const getTrending = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const movies = await movieService.getTrendingMovies(limit);
    return res.status(200).json({ status: "success", data: movies });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/top/rated (Tạm thời lấy theo view cao nhất nếu chưa có rating)
 */
const getTopRated = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const movies = await movieService.getTopRatedMovies(limit);
    return res.status(200).json({ status: "success", data: movies });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/new/releases
 */
const getNewReleases = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const movies = await movieService.getNewReleases(limit);
    return res.status(200).json({ status: "success", data: movies });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/genre/:genre
 */
const getByGenre = async (req, res) => {
  try {
    const { genre } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await movieService.getMoviesByGenre(genre, page, limit);
    return res.status(200).json({ status: "success", ...result });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

/**
 * GET /movies/search/query?q=tenphim
 */
const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ status: "error", message: "Thiếu từ khóa tìm kiếm" });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await movieService.searchMovies(q, page, limit);
    return res.status(200).json({ status: "success", ...result });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

// --- Các hàm dưới đây bạn có thể để trống hoặc implement sau khi làm chức năng User ---

const getEpisodes = async (req, res) => {
    // Logic lấy tập phim (thường đã có trong getById rồi nên API này có thể không cần thiết lắm, trừ khi load lười)
    return res.status(200).json({ status: "success", data: [] });
};

const getCast = async (req, res) => {
    // Logic lấy diễn viên
    return res.status(200).json({ status: "success", data: [] });
};

const getComments = async (req, res) => {
  // Cần model Comment
  return res.status(200).json({ status: "success", data: [] });
};

const postComment = async (req, res) => {
  // Cần Middleware Auth
  return res.status(201).json({ status: "success", message: "Đã đăng bình luận" });
};

const rateMovie = async (req, res) => {
   // Cần Middleware Auth
  return res.status(200).json({ status: "success", message: "Đã đánh giá" });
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