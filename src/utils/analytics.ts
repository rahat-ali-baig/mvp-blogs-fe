import apiClient from './axiosClient';

interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: Record<string, string[]>;
}

export interface AuthorStats {
  _id: string;
  author: string;
  postCount: number;
  authorEmail?: string;
}

export interface TopPost {
  _id: string;
  title: string;
  commentCount: number;
  postTitle?: string;
  postSlug?: string;
  authorName?: string;
}

export interface DailyPosts {
  date: string;
  count: number;
}

export interface AnalyticsData {
  authors: AuthorStats[];
  topPosts: TopPost[];
  dailyPosts: DailyPosts[];
}

export const getTopAuthors = async (): Promise<ApiResponse<AuthorStats[]>> => {
  try {
    const response = await apiClient.get('/analytics/top-authors');
    
    const transformedData = response.data.data?.map((item: any) => ({
      _id: item._id,
      author: item.authorName || 'Unknown Author',
      postCount: item.posts || 0,
      authorEmail: item.authorEmail
    })) || [];

    return {
      success: true,
      data: transformedData,
    };
  } catch (error: any) {
    console.error('Failed to fetch top authors:', error);
    return {
      success: false,
      message: error.response?.data?.error || error.message || 'Failed to fetch top authors',
    };
  }
};

export const getTopCommentedPosts = async (): Promise<ApiResponse<TopPost[]>> => {
  try {
    const response = await apiClient.get('/analytics/top-commented');
    
    // Transform the backend response to match frontend expectations
    const transformedData = response.data.data?.map((item: any) => ({
      _id: item._id,
      title: item.postTitle || 'Untitled Post',
      commentCount: item.comments || 0,
      postSlug: item.postSlug,
      authorName: item.authorName
    })) || [];

    return {
      success: true,
      data: transformedData,
    };
  } catch (error: any) {
    console.error('Failed to fetch top commented posts:', error);
    return {
      success: false,
      message: error.response?.data?.error || error.message || 'Failed to fetch top commented posts',
    };
  }
};

export const getDailyPosts = async (): Promise<ApiResponse<DailyPosts[]>> => {
  try {
    const response = await apiClient.get('/analytics/posts-per-day');
    return {
      success: true,
      data: response.data.data || [],
    };
  } catch (error: any) {
    console.error('Failed to fetch daily posts data:', error);
    return {
      success: false,
      message: error.response?.data?.error || error.message || 'Failed to fetch daily posts data',
    };
  }
};

export const getAllAnalytics = async (): Promise<ApiResponse<AnalyticsData>> => {
  try {
    const [authorsResponse, postsResponse, dailyResponse] = await Promise.all([
      getTopAuthors(),
      getTopCommentedPosts(),
      getDailyPosts()
    ]);

    if (!authorsResponse.success) {
      return {
        success: false,
        message: authorsResponse.message,
      };
    }

    if (!postsResponse.success) {
      return {
        success: false,
        message: postsResponse.message,
      };
    }

    if (!dailyResponse.success) {
      return {
        success: false,
        message: dailyResponse.message,
      };
    }

    return {
      success: true,
      data: {
        authors: authorsResponse.data || [],
        topPosts: postsResponse.data || [],
        dailyPosts: dailyResponse.data || [],
      },
    };
  } catch (error: any) {
    console.error('Failed to fetch analytics data:', error);
    return {
      success: false,
      message: error.message || 'Failed to fetch analytics data',
    };
  }
};

export const generateChartData = (dailyPosts: DailyPosts[]) => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  return last7Days.map(date => {
    const existingData = dailyPosts.find(d => d.date === date);
    return {
      date,
      count: existingData ? existingData.count : 0,
      day: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    };
  });
};

export const calculateStats = (authors: AuthorStats[], dailyPosts: DailyPosts[]) => {
  const totalPosts = authors.reduce((total, author) => total + (author.postCount || 0), 0);
  const activeDays = dailyPosts.filter(day => day.count > 0).length;
  const averagePostsPerDay = totalPosts > 0 ? (totalPosts / Math.max(activeDays, 1)).toFixed(1) : '0';

  return {
    totalAuthors: authors.length,
    totalPosts,
    activeDays,
    averagePostsPerDay,
  };
};

export const getAnalyticsWithCache = async (useCache: boolean = true): Promise<ApiResponse<AnalyticsData>> => {
  const cacheKey = 'analytics_cache';
  const cacheTimestampKey = 'analytics_cache_timestamp';
  const cacheDuration = 5 * 60 * 1000;

  if (useCache) {
    const cachedData = localStorage.getItem(cacheKey);
    const cachedTimestamp = localStorage.getItem(cacheTimestampKey);

    if (cachedData && cachedTimestamp) {
      const now = Date.now();
      const cacheTime = parseInt(cachedTimestamp, 10);

      if (now - cacheTime < cacheDuration) {
        try {
          const parsedData = JSON.parse(cachedData);
          return {
            success: true,
            data: parsedData,
          };
        } catch (error) {
          console.warn('Failed to parse cached analytics data', error);
        }
      }
    }
  }

  const response = await getAllAnalytics();

  if (response.success && response.data) {
    try {
      localStorage.setItem(cacheKey, JSON.stringify(response.data));
      localStorage.setItem(cacheTimestampKey, Date.now().toString());
    } catch (error) {
      console.warn('Failed to cache analytics data', error);
    }
  }

  return response;
};