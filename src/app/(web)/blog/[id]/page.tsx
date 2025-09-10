"use client";

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { 
  FiCalendar, 
  FiUser, 
  FiClock, 
  FiArrowLeft, 
  FiShare2, 
  FiMessageSquare,
  FiEdit3,
  FiTrash2,
  FiSend,
  FiLoader,
  FiHeart,
  FiBookmark
} from 'react-icons/fi';
import { getBlogDetails } from '@/utils/blogs';
import { 
  createComment, 
  getComments, 
  updateComment, 
  deleteComment, 
  Comment 
} from '@/utils/comments';
import { useAuth } from "@/context/AuthProvider";

// Types
interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  tags: string[];
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
  featured_image?: {
    url: string;
    alt: string;
  };
  status: 'draft' | 'published' | 'archived';
  commentCount: number;
  createdAt: string;
  updatedAt: string;
  readTime: number;
}

const BlogDetailPage = () => {
  const params = useParams();
  const blogId = params.id as string;
  const { user } = useAuth();
  
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Comments state
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      try {
        setLoading(true);
        const response = await getBlogDetails(blogId);
        
        if (response.success && response.data) { 
          // @ts-ignore
          setBlog(response.data);
          // Fetch comments after blog details are loaded
          await fetchComments(response.data._id);
        } else {
          setError(response.message || 'Failed to fetch blog details');
        }
      } catch (err) {
        setError('An error occurred while fetching blog details');
      } finally {
        setLoading(false);
      }
    };

    if (blogId) {
      fetchBlogDetails();
    }
  }, [blogId]);

  const fetchComments = async (postId: string) => {
    try {
      setCommentsLoading(true);
      const response = await getComments(postId);
      
      if (response.success && response.data) {
        setComments(response.data.comments || []);
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !blog || !user) return;
    
    try {
      setCommentLoading(true);
      const response = await createComment({
        text: commentText,
        post: blog._id
      });
      
      if (response.success) {
        setCommentText('');
        // Refresh comments
        await fetchComments(blog._id);
      } else {
        alert(response.message || 'Failed to post comment');
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
      alert('Failed to post comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleUpdateComment = async (commentId: string) => {
    if (!editCommentText.trim()) return;
    
    try {
      setCommentLoading(true);
      const response = await updateComment(commentId, {
        text: editCommentText
      });
      
      if (response.success) {
        setEditingCommentId(null);
        setEditCommentText('');
        // Refresh comments
        if (blog) await fetchComments(blog._id);
      } else {
        alert(response.message || 'Failed to update comment');
      }
    } catch (err) {
      console.error('Failed to update comment:', err);
      alert('Failed to update comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    
    try {
      setCommentLoading(true);
      const response = await deleteComment(commentId);
      
      if (response.success) {
        // Refresh comments
        if (blog) await fetchComments(blog._id);
      } else {
        alert(response.message || 'Failed to delete comment');
      }
    } catch (err) {
      console.error('Failed to delete comment:', err);
      alert('Failed to delete comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleShare = async () => {
    if (navigator.share && blog) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing content:', err);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading blog post...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Blog Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'The blog you are looking for does not exist.'}</p>
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <FiArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full pb-16 bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="w-full bg-white shadow-sm relative">
        <div className="absolute top-6 left-6">
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
          >
            <FiArrowLeft className="w-5 h-5" />
            Back
          </button>
        </div>
        
        <div className="max-w-6xl mx-auto px-6 py-12 pt-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">{blog.title}</h1>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-gray-600 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium">
                {blog.author.name.charAt(0).toUpperCase()}
              </div>
              <span>{blog.author.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCalendar className="w-4 h-4" />
              {new Date(blog.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="flex items-center gap-2">
              <FiClock className="w-4 h-4" />
              {blog.readTime || 5} min read
            </div>
          </div>
          
          <div className="flex justify-center gap-4 mt-6">
            <button 
              onClick={() => setLiked(!liked)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${liked ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <FiHeart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              {liked ? 'Liked' : 'Like'}
            </button>
            
            <button 
              onClick={() => setSaved(!saved)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${saved ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <FiBookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved' : 'Save'}
            </button>
            
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <FiShare2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {blog.featured_image && (
        <div className="w-full max-w-6xl mx-auto px-6 my-12">
          <img
            src={blog.featured_image.url}
            alt={blog.featured_image.alt || blog.title}
            className="w-full h-72 md:h-96 lg:h-[500px] object-cover rounded-2xl shadow-xl"
          />
        </div>
      )}

      {/* Content */}
      <article className="w-full max-w-4xl mx-auto px-6 my-12">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <div 
            className="prose prose-lg max-w-none text-gray-700 leading-8"
            dangerouslySetInnerHTML={{ __html: blog.content }} 
          />

          {/* Tags */}
          {blog.tags && blog.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
              <div className="flex flex-wrap gap-3">
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Comments Section */}
      <section className="w-full max-w-4xl mx-auto px-6 mb-16">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiMessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            Comments ({blog.commentCount})
          </h2>

          {/* Add Comment Form */}
          {user ? (
            <form onSubmit={handleSubmitComment} className="mb-10 p-6 bg-gray-50 rounded-xl">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium text-lg">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                </div>
                <div className="flex-1">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your thoughts..."
                    className="w-full px-5 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none shadow-sm"
                    rows={4}
                    required
                  />
                  <div className="flex justify-end mt-4">
                    <button
                      type="submit"
                      disabled={commentLoading || !commentText.trim()}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-colors"
                    >
                      {commentLoading ? (
                        <FiLoader className="w-4 h-4 animate-spin" />
                      ) : (
                        <FiSend className="w-4 h-4" />
                      )}
                      Post Comment
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-6 bg-blue-50 rounded-xl text-center">
              <p className="text-blue-700">Please log in to leave a comment.</p>
            </div>
          )}

          {/* Comments List */}
          {commentsLoading ? (
            <div className="flex justify-center py-12">
              <FiLoader className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-8">
              {comments.map((comment) => (
                <div key={comment._id} className="border-b border-gray-200 pb-8 last:border-0">
                  {editingCommentId === comment._id ? (
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-lg">
                          {comment.commenter.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-1">
                        <textarea
                          value={editCommentText}
                          onChange={(e) => setEditCommentText(e.target.value)}
                          className="w-full px-5 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none shadow-sm"
                          rows={4}
                          required
                        />
                        <div className="flex justify-end gap-3 mt-4">
                          <button
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditCommentText('');
                            }}
                            className="px-5 py-2 text-gray-600 hover:text-gray-800 rounded-lg"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleUpdateComment(comment._id)}
                            disabled={commentLoading}
                            className="px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 shadow-md"
                          >
                            {commentLoading ? 'Updating...' : 'Update'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-lg">
                          {comment.commenter.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{comment.commenter.name}</h4>
                          <span className="text-sm text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-3">{comment.text}</p>
                        {/* @ts-ignore */}
                        {user && user._id === comment.commenter._id && (
                          <div className="flex gap-4 text-sm">
                            <button
                              onClick={() => {
                                setEditingCommentId(comment._id);
                                setEditCommentText(comment.text);
                              }}
                              className="text-blue-600 hover:text-blue-800 flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-blue-50"
                            >
                              <FiEdit3 className="w-4 h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-red-600 hover:text-red-800 flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-red-50"
                            >
                              <FiTrash2 className="w-4 h-4" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl">
              <FiMessageSquare className="w-16 h-16 mx-auto mb-4 opacity-40" />
              <p className="text-lg">No comments yet. Be the first to share your thoughts!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default BlogDetailPage;