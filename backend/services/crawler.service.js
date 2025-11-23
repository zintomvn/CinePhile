// backend/services/crawler.service.js
const axios = require("axios");
const MovieModel = require("../models/movie.model");
const EpisodeModel = require("../models/episode.model");
const CastModel = require("../models/cast.model");

const API_BASE_URL = "https://phimapi.com";

const crawlMovies = async (page = 1) => {
  try {
    console.log(`🚀 Bắt đầu crawl trang ${page}...`);
    
    // Gọi API lấy danh sách phim
    const listResponse = await axios.get(`${API_BASE_URL}/danh-sach/phim-moi-cap-nhat?page=${page}`);
    const moviesList = listResponse.data.items;
    let count = 0;

    for (const movieItem of moviesList) {
      const slug = movieItem.slug;
      try {
        // Gọi API lấy chi tiết từng phim
        const detailResponse = await axios.get(`${API_BASE_URL}/phim/${slug}`);
        const movieData = detailResponse.data.movie;
        const episodesData = detailResponse.data.episodes;

        // =========================================================
        // 1. XỬ LÝ MOVIE (Bảng movies)
        // Map dữ liệu từ API sang Schema mới [cite: 18-31]
        // =========================================================
        const moviePayload = {
          title: movieData.name,                  // Map từ name
          englishTitle: movieData.origin_name,    // Map từ origin_name
          description: movieData.content,         // Map từ content
          poster: movieData.poster_url,
          backgroundImage: movieData.thumb_url,
          type: movieData.type === 'series' ? 'series' : 'movie',
          year: movieData.year,
          duration: movieData.time,
          quality: movieData.quality,
          // Lấy quốc gia đầu tiên
          country: movieData.country && movieData.country.length > 0 ? movieData.country[0].name : "Unknown",
          // Map mảng category thành mảng string genres [cite: 25]
          genres: movieData.category ? movieData.category.map(c => c.name) : [],
          status: movieData.status,
          slug: movieData.slug,
          isNewRelease: true, // Đánh dấu là phim mới cập nhật
        };

        // Lưu hoặc Cập nhật phim (Upsert)
        const savedMovie = await MovieModel.findOneAndUpdate(
          { slug: slug },
          moviePayload,
          { upsert: true, new: true }
        );

        const movieId = savedMovie._id; // Lấy ID để làm khóa ngoại cho các bảng con [cite: 35]

        // =========================================================
        // 2. XỬ LÝ CAST (Bảng cast) [cite: 34]
        // =========================================================
        
        // Bước A: Xóa cast cũ để tránh trùng lặp khi update
        await CastModel.deleteMany({ movieId: movieId });

        const castList = [];
        // Xử lý diễn viên
        if (movieData.actor && Array.isArray(movieData.actor)) {
            movieData.actor.forEach((actorName, index) => {
                castList.push({
                    movieId: movieId,
                    name: actorName,
                    role: 'actor',
                    order: index // Lưu thứ tự xuất hiện
                });
            });
        }
        // Xử lý đạo diễn
        if (movieData.director && Array.isArray(movieData.director)) {
             movieData.director.forEach(directorName => {
                castList.push({
                    movieId: movieId,
                    name: directorName,
                    role: 'director'
                });
            });
        }
        
        // Bước B: Lưu danh sách cast mới
        if (castList.length > 0) {
            await CastModel.insertMany(castList);
        }

        // =========================================================
        // 3. XỬ LÝ EPISODES (Bảng episodes) [cite: 34, 36]
        // =========================================================
        
        // Bước A: Xóa episodes cũ
        await EpisodeModel.deleteMany({ movieId: movieId });

        const episodeList = [];
        const seenEpisodes = new Set(); // Set dùng để lọc trùng tên tập

        if (episodesData && Array.isArray(episodesData)) {
            episodesData.forEach(server => {
                server.server_data.forEach(ep => {
                    const episodeName = ep.name; 
                    
                    // --- LOGIC QUAN TRỌNG: LỌC TRÙNG ---
                    // Chỉ lấy tập này nếu chưa từng gặp trong Set seenEpisodes
                    if (!seenEpisodes.has(episodeName)) {
                        seenEpisodes.add(episodeName); // Đánh dấu đã lấy

                        episodeList.push({
                            movieId: movieId,            // Khóa ngoại trỏ về bảng movies
                            server_name: server.server_name,
                            episode: episodeName,        // Tên tập (VD: "1", "Full")
                            title: `Tập ${episodeName}`,
                            videoUrl: ep.link_m3u8,      // Link m3u8 [cite: 36]
                            duration: movieData.time,
                            season: 1,                   // Mặc định season 1 nếu API không có
                            createdAt: new Date(),
                            updatedAt: new Date()
                        });
                    }
                });
            });
        }
        
        // Bước B: Lưu danh sách episodes đã lọc trùng
        if (episodeList.length > 0) {
            await EpisodeModel.insertMany(episodeList);
        }

        console.log(`✅ Đã cập nhật: ${movieData.name} (ID: ${movieId})`);
        count++;

      } catch (err) {
        console.error(`❌ Lỗi khi lấy chi tiết phim ${slug}:`, err.message);
      }
    }
    
    return {
      status: "success",
      message: `Đã quét xong trang ${page}`,
      updated_count: count,
    };

  } catch (error) {
    console.error("❌ Lỗi Crawl System:", error.message);
    throw error;
  }
};

module.exports = { crawlMovies };