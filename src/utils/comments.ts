import apiClient from "./axiosClient";

export interface Comment {
  _id: string;
  text: string;
  commenter: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  post: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentResponse {
  comments: Comment[];
  totalPages: number;
  currentPage: number;
  total: number;
}

export interface CreateCommentData {
  text: string;
  post: string;
}

export interface UpdateCommentData {
  text: string;
}

// Create a new comment
export const createComment = async (commentData: CreateCommentData): Promise<any> => {
  try {
    const response = await apiClient.post('/comments', commentData);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Failed to create comment.',
    };
  }
};

// Get comments for a specific post
export const getComments = async (
  postId: string, 
  page: number = 1, 
  limit: number = 10
): Promise<any> => {
  try {
    const response = await apiClient.get(`/comments?post=${postId}&page=${page}&limit=${limit}`);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Failed to fetch comments.',
    };
  }
};

// Get a single comment
export const getComment = async (commentId: string): Promise<any> => {
  try {
    const response = await apiClient.get(`/comments/${commentId}`);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Failed to fetch comment.',
    };
  }
};

// Update a comment
export const updateComment = async (commentId: string, commentData: UpdateCommentData): Promise<any> => {
  try {
    const response = await apiClient.put(`/comments/${commentId}`, commentData);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Failed to update comment.',
    };
  }
};

// Delete a comment
export const deleteComment = async (commentId: string): Promise<any> => {
  try {
    const response = await apiClient.delete(`/comments/${commentId}`);
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.error || 'Failed to delete comment.',
    };
  }
};