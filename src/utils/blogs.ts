import apiClient from './axiosClient';

interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: Record<string, string[]>;
}

export interface Blog {
    _id: string;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    tags: string[];
    featured_image?: {
        url: string;
        alt: string;
    };
    status: string
    commentCount: number;
    createdAt: string;
    updatedAt: string;
    author: {
        _id: string;
        name: string;
        email: string;
    };
}

export interface BlogStats {
    draft: number;
    published: number;
    archived: number;
    total: number;
    totalComments: number;
}

export interface Pagination {
    currentPage: number;
    totalPages: number;
    totalBlogs: number;
    hasNext: boolean;
    hasPrev: boolean;
    limit: number;
}

export interface BlogsResponse {
    blogs: Blog[];
    pagination: Pagination;
}

export const getBlogs = async (
    page: number = 1,
    limit: number = 10
): Promise<ApiResponse<BlogsResponse>> => {
    try {
        const response = await apiClient.get('/blogs/get-blogs', {
            params: { page, limit },
        });
        return { success: true, data: response.data };
    } catch (error: any) {
        return {
            success: false,
            message: error.response?.data?.error || 'Failed to fetch blogs',
        };
    }
};

export const getBlogDetails = async (id: string): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.get(`/blogs/get-blog-details/${id}`);
        return { success: true, data: response.data };
    } catch (error: any) {
        return {
            success: false,
            message: error.response?.data?.message || 'Failed to fetch blog details.',
            errors: error.response?.data?.errors,
        };
    }
};

export const likeBlog = async (id: string): Promise<ApiResponse<{ id: string; likes: number }>> => {
    try {
        const response = await apiClient.post(`/blogs/like-blog/${id}`);
        return { success: true, data: response.data };
    } catch (error: any) {
        return {
            success: false,
            message: error.response?.data?.message || 'Failed to like blog.',
            errors: error.response?.data?.errors,
        };
    }
};

// Get user's blogs with pagination and filtering
export const getUserBlogs = async (
    page: number = 1,
    limit: number = 10,
    status?: string,
    search?: string
): Promise<ApiResponse<BlogsResponse>> => {
    try {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
        });

        if (status) params.append('status', status);
        if (search) params.append('search', search);

        const response = await apiClient.get(`/blogs/user?${params.toString()}`);
        
        return {
            success: true,
            data: response.data.data
        };
    } catch (error: any) {
        console.error('Failed to fetch user blogs:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to fetch blogs'
        };
    }
};

// Get blog statistics for user
export const getBlogStats = async (): Promise<ApiResponse<BlogStats>> => {
    try {
        const response = await apiClient.get('/blogs/stats');
        
        return {
            success: true,
            data: response.data.data
        };
    } catch (error: any) {
        console.error('Failed to fetch blog stats:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to fetch blog statistics'
        };
    }
};

// Create a new blog
export const createBlog = async (blogData: {
    title: string;
    content: string;
    tags?: string[];
    featured_image?: {
        url: string;
        alt: string;
    };
    status: string;
}): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.post('/blogs/create-blog', blogData);
        
        return {
            success: true,
            data: response.data.blog,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to create blog:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to create blog'
        };
    }
};

// Update a blog
export const updateBlog = async (
    blogId: string,
    blogData: {
        title?: string;
        content?: string;
        tags?: string[];
        featured_image?: {
            url: string;
            alt: string;
        };
        status?: string;
    }
): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.put(`/blogs/${blogId}`, blogData);
        
        return {
            success: true,
            data: response.data.blog,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to update blog:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to update blog'
        };
    }
};

// Delete a blog
export const deleteBlog = async (blogId: string): Promise<ApiResponse> => {
    try {
        const response = await apiClient.delete(`/blogs/delete-blog/${blogId}`);
        
        return {
            success: true,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to delete blog:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to delete blog'
        };
    }
};

// Update blog status
export const updateBlogStatus = async (
    blogId: string,
    status: 'draft' | 'published' | 'archived'
): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.patch(`/blogs/${blogId}/status`, { status });
        
        return {
            success: true,
            data: response.data.blog,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to update blog status:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to update blog status'
        };
    }
};

export const getBlogById = async (blogId: string): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.get(`/blogs/${blogId}`);
        
        return {
            success: true,
            data: response.data.blog
        };
    } catch (error: any) {
        console.error('Failed to fetch blog:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to fetch blog'
        };
    }
};

export const getBlogBySlug = async (slug: string): Promise<ApiResponse<Blog>> => {
    try {
        const response = await apiClient.get(`/blogs/slug/${slug}`);
        
        return {
            success: true,
            data: response.data.blog
        };
    } catch (error: any) {
        console.error('Failed to fetch blog:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to fetch blog'
        };
    }
};

export const getPublicBlogs = async (
    page: number = 1,
    limit: number = 10,
    search?: string,
    tags?: string[]
): Promise<ApiResponse<BlogsResponse>> => {
    try {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
        });

        if (search) params.append('search', search);
        if (tags && tags.length > 0) {
            tags.forEach(tag => params.append('tags', tag));
        }

        const response = await apiClient.get(`/blogs/public?${params.toString()}`);
        
        return {
            success: true,
            data: response.data.data
        };
    } catch (error: any) {
        console.error('Failed to fetch public blogs:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to fetch blogs'
        };
    }
};

export const bulkUpdateBlogStatus = async (
    blogIds: string[],
    status: 'draft' | 'published' | 'archived'
): Promise<ApiResponse> => {
    try {
        const response = await apiClient.patch('/blogs/bulk/status', {
            blogIds,
            status
        });
        
        return {
            success: true,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to bulk update blog status:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to update blogs'
        };
    }
};

export const bulkDeleteBlogs = async (blogIds: string[]): Promise<ApiResponse> => {
    try {
        const response = await apiClient.delete('/blogs/bulk', {
            data: { blogIds }
        });
        
        return {
            success: true,
            message: response.data.message
        };
    } catch (error: any) {
        console.error('Failed to bulk delete blogs:', error);
        return {
            success: false,
            message: error.response?.data?.error || error.message || 'Failed to delete blogs'
        };
    }
};

export const validateBlogData = (blogData: {
    title: string;
    content: string;
    tags?: string[];
    featured_image?: { url: string; alt: string };
}) => {
    const errors: string[] = [];

    if (!blogData.title || blogData.title.trim().length < 5) {
        errors.push('Title must be at least 5 characters long');
    }

    if (!blogData.content || blogData.content.trim().length < 100) {
        errors.push('Content must be at least 100 characters long');
    }

    if (blogData.tags && blogData.tags.length > 10) {
        errors.push('Maximum 10 tags allowed');
    }

    if (blogData.featured_image?.url) {
        try {
            new URL(blogData.featured_image.url);
        } catch {
            errors.push('Featured image URL is not valid');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};