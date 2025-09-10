"use client";

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FiUsers, FiMessageSquare, FiTrendingUp, FiCalendar, FiRefreshCw } from 'react-icons/fi';
import {
  getAnalyticsWithCache,
  generateChartData,
  calculateStats,
  AnalyticsData,
} from '@/utils/analytics';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async (useCache = true) => {
    try {
      if (!useCache) setRefreshing(true);

      const response = await getAnalyticsWithCache(useCache);

      if (response.success && response.data) {
        setAnalytics(response.data);
        setError(null);
      } else {
        setError(response.message || 'Failed to fetch analytics data');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleRefresh = () => {
    fetchAnalytics(false);
  };

  if (loading) {
    return (
      <div className="w-full bg-white">
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded-lg w-48 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-16"></div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <div className="h-6 bg-gray-200 rounded w-32 mb-6"></div>
                  <div className="h-64 bg-gray-100 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white flex items-center justify-center px-4 py-20">
        <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-black mb-2">Error Loading Analytics</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 font-semibold rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const chartData = generateChartData(analytics.dailyPosts);
  const stats = calculateStats(analytics.authors, analytics.dailyPosts);

  const getPostLabel = (count: number) => count === 1 ? 'Blog' : 'Blogs';
  const getAuthorLabel = (count: number) => count === 1 ? 'Author' : 'Authors';
  const getDayLabel = (count: number) => count === 1 ? 'Day' : 'Days';

  return (
    <div className="w-full bg-white h-[calc(100vh-80px)] overflow-y-auto">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2">
              Analytics Overview
            </h1>
            <p className="text-gray-600">
              Track your community's growth and engagement
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 font-semibold rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiUsers className="w-6 h-6 text-gray-700" />
              </div>
              <span className="text-2xl font-bold text-black">{stats.totalAuthors}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Total {getAuthorLabel(stats.totalAuthors)}</h3>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiMessageSquare className="w-6 h-6 text-gray-700" />
              </div>
              <span className="text-2xl font-bold text-black">{stats.totalPosts}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Total {getPostLabel(stats.totalPosts)}</h3>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiCalendar className="w-6 h-6 text-gray-700" />
              </div>
              <span className="text-2xl font-bold text-black">{stats.activeDays}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Active {getDayLabel(stats.activeDays)}</h3>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiTrendingUp className="w-6 h-6 text-gray-700" />
              </div>
              <span className="text-2xl font-bold text-black">{stats.averagePostsPerDay}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-600">Avg Blogs/Day</h3>
          </div>
        </div>

        {/* Main Analytics Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

          {/* Blogs Created Chart */}
          <div className="xl:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiTrendingUp className="w-5 h-5 text-gray-700" />
              </div>
              <h3 className="text-lg font-bold text-black">Blogs Created (Last 7 Days)</h3>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="day"
                    stroke="#6b7280"
                    fontSize={12}
                    fontWeight="500"
                  />
                  <YAxis stroke="#6b7280" fontSize={12} fontWeight="500" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#374151',
                      border: 'none',
                      borderRadius: '8px',
                      color: 'white',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                    labelFormatter={(value, payload) => {
                      if (payload && payload[0]) {
                        return payload[0].payload.fullDate;
                      }
                      return value;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#4b5563"
                    strokeWidth={3}
                    dot={{ fill: '#4b5563', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#4b5563', strokeWidth: 2, fill: '#ffffff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Authors */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiUsers className="w-5 h-5 text-gray-700" />
              </div>
              <h3 className="text-lg font-bold text-black">Top Authors</h3>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto">
              {analytics.authors.slice(0, 8).map((author, index) => (
                <div key={author._id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 group">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-black truncate group-hover:text-gray-700 transition-colors" title={author.author}>
                        {author.author}
                      </p>
                      <p className="text-xs text-gray-500">Author</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-black text-sm">{author.postCount}</p>
                    <p className="text-xs text-gray-500">{getPostLabel(author.postCount).toLowerCase()}</p>
                  </div>
                </div>
              ))}
            </div>

            {analytics.authors.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FiUsers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">No authors found</p>
              </div>
            )}
          </div>

          {/* Most Commented Blogs */}
          <div className="xl:col-span-3 bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:border-gray-200 transition-all duration-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center">
                <FiMessageSquare className="w-5 h-5 text-gray-700" />
              </div>
              <h3 className="text-lg font-bold text-black">Most Commented Blogs</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.topPosts.slice(0, 6).map((post, index) => (
                <article key={post._id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all duration-300 border border-gray-100 hover:border-gray-200 group">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-black line-clamp-2 mb-2 text-sm group-hover:text-gray-700 transition-colors" title={post.title}>
                        {post.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FiMessageSquare className="w-3 h-3" />
                        <span className="font-medium">
                          {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
                        </span>
                      </div>
                      {post.authorName && (
                        <p className="text-xs text-gray-500 mt-1">by {post.authorName}</p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {analytics.topPosts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FiMessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">No commented blogs found</p>
                <p className="text-xs">Blogs with comments will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-500">
          <p className="font-medium">Data refreshes every 5 minutes • Last updated: {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;