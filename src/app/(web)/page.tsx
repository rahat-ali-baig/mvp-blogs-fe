"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiChevronDown, FiFileText } from "react-icons/fi";
import { getBlogs, Blog } from "@/utils/blogs";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBlogs = async (pageNum: number) => {
    setLoading(true);
    const response = await getBlogs(pageNum, 5);
    if (response.success && response.data) {
      if (pageNum === 1) {
        setBlogs(response.data.blogs);
      } else {
        setBlogs((prev) => [...prev, ...(response as any).data.blogs]);
      }
      setTotalPages(response.data.totalPages);
    } else {
      setError(response.message || 'Failed to fetch blogs');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBlogs(1);
  }, []);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchBlogs(nextPage);
    }
  };

  return (
    <div className="w-full min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 text-center py-20">
        <h1 className="text-4xl md:text-6xl font-bold text-black mb-6 leading-tight">
          Discover Amazing
          <span className="bg-gradient-to-r from-gray-500 to-gray-900 bg-clip-text text-transparent">
            {" "}
            Stories
          </span>
        </h1>

        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
          Explore cutting-edge insights, tutorials, and stories from the world of technology and development
        </p>
      </div>

      {/* Blog Grid */}
      <div className="px-4 sm:px-6 lg:px-8 pt-14">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-black mb-4">Latest Articles</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Stay updated with our latest insights, tutorials, and industry trends
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-gray-500">
            <p>Loading blogs...</p>
          </div>
        ) : error ? (
          <div className="flex justify-center py-20 text-red-500">
            <p>{error}</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <FiFileText className="text-5xl mb-4" />
            <p className="text-lg font-medium">No blog found in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <article
                key={blog._id}
                className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:border-gray-200 transition-all duration-300 group"
              >
                <div className="aspect-w-16 aspect-h-9 overflow-hidden">
                  <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <span className="text-gray-500">Article Image</span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-black mb-3 group-hover:text-gray-700 transition-colors duration-300 line-clamp-2">
                    {blog.title}
                  </h3>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {blog.author.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <p className="font-medium text-black text-sm">{blog.author.name}</p>
                        <p className="text-xs text-gray-500">{blog.createdAt}</p>
                      </div>
                    </div>
                    <Link
                      href={`/blog/${blog._id}`}
                      className="text-gray-600 hover:text-black transition-colors duration-200"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {!loading && page < totalPages && (
          <div className="text-center mt-12">
            <button
              onClick={handleLoadMore}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 font-semibold rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              Load More
              <FiChevronDown className="w-5 h-5" />
            </button>
          </div>
        )}

        {loading && page > 1 && (
          <div className="flex justify-center py-8 text-gray-500">
            <p>Loading more blogs...</p>
          </div>
        )}
      </div>
    </div>
  );
}
