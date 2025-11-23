// backend/services/movie.service.js
const mongoose = require("mongoose");
const MovieModel = require("../models/movie.model");
const EpisodeModel = require("../models/episode.model");
const CastModel = require("../models/cast.model");
const RatingModel = require("../models/rating.model");

const getAll = async (filters = {}, pagination = { page: 1, limit: 10 }) => {
  try {
    const query = {};

    if (filters.genre) query.genres = filters.genre;
    if (filters.country) query.country = filters.country;
    if (filters.year) query.year = Number(filters.year);
    if (filters.type) query.type = filters.type;

    let sortOptions = { createdAt: -1 };
    
    if (filters.sort === "view") {
      sortOptions = { viewCount: -1 };
    } else if (filters.sort === "rating") {
      sortOptions = { rating: -1 };
    } else if (filters.sort === "oldest") {
      sortOptions = { createdAt: 1 };
    }

    const page = Number(pagination.page) || 1;
    const limit = Number(pagination.limit) || 10;
    const skip = (page - 1) * limit;

    const movies = await MovieModel.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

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

const getById = async (id) => {
  try {
    let movie;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      movie = await MovieModel.findById(id);
    } else {
      movie = await MovieModel.findOne({ slug: id });
    }

    if (movie) {
      await MovieModel.findByIdAndUpdate(movie._id, { $inc: { viewCount: 1 } });
      movie.viewCount += 1;
    }

    return movie;
  } catch (error) {
    throw error;
  }
};

const getTrending = async (limit = 10) => {
  try {
    const movies = await MovieModel.find({})
      .sort({ viewCount: -1 })
      .limit(limit)
      .select("title slug backgroundImage poster viewCount year englishTitle rating");
    return { data: movies };
  } catch (error) {
    throw error;
  }
};

const getTopRated = async (limit = 10) => {
  try {
    const movies = await MovieModel.find({})
      .sort({ rating: -1, totalRatings: -1 })
      .limit(limit);
    return { data: movies };
  } catch (error) {
    throw error;
  }
};

const getNewReleases = async (limit = 10) => {
  try {
    const movies = await MovieModel.find({ isNewRelease: true })
      .sort({ createdAt: -1 })
      .limit(limit);
    return { data: movies };
  } catch (error) {
    throw error;
  }
};

const getByGenre = async (genre, filters = {}) => {
  try {
    return await getAll({ genre: genre }, filters);
  } catch (error) {
    throw error;
  }
};

const search = async (queryStr, filters = {}) => {
  try {
    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;
    const skip = (page - 1) * limit;

    const searchCondition = {
      $or: [
        { title: { $regex: queryStr, $options: "i" } },
        { englishTitle: { $regex: queryStr, $options: "i" } },
        { slug: { $regex: queryStr, $options: "i" } }
      ],
    };

    const movies = await MovieModel.find(searchCondition)
      .skip(skip)
      .limit(limit);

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

const getEpisodes = async (movieIdOrSlug) => {
  try {
    const movie = await getById(movieIdOrSlug);
    if (!movie) return { data: [] };

    const episodes = await EpisodeModel.find({ movieId: movie._id })
      .sort({ server_name: 1, episode: 1 });

    return { data: episodes };
  } catch (error) {
    throw error;
  }
};

const getCast = async (movieIdOrSlug) => {
  try {
    const movie = await getById(movieIdOrSlug);
    if (!movie) return { data: [] };
    const cast = await CastModel.find({ movieId: movie._id });
    return { data: cast };
  } catch (error) {
    throw error;
  }
};

const getComments = async (movieId, filters) => {
  return { data: [], pagination: {} };
};

const postComment = async (movieId, userId, commentData) => {
  return { message: "Chức năng đang phát triển" };
};

const rateMovie = async (movieId, userId, star) => {
  try {
    const mId = new mongoose.Types.ObjectId(movieId);
    const uId = new mongoose.Types.ObjectId(userId);

    await RatingModel.findOneAndUpdate(
      { movieId: mId, userId: uId }, 
      { rating: star },                     
      { upsert: true, new: true }           
    );

    const stats = await RatingModel.aggregate([
      { $match: { movieId: mId } },
      { 
        $group: { 
          _id: '$movieId', 
          averageRating: { $avg: '$rating' },  
          totalRatings: { $sum: 1 }            
        } 
      }
    ]);

    if (stats.length > 0) {
      const avgRating = Math.round(stats[0].averageRating * 10) / 10;
      await MovieModel.findByIdAndUpdate(mId, {
        rating: avgRating,
        totalRatings: stats[0].totalRatings
      });
      return { 
        status: "success", 
        message: "Đánh giá thành công",
        data: { rating: avgRating, totalRatings: stats[0].totalRatings }
      };
    }
    return { status: "success", message: "Đã ghi nhận đánh giá" };
  } catch (error) {
    throw error;
  }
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