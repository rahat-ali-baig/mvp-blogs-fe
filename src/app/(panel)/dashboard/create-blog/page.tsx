"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import {
    FiArrowLeft,
    FiSave,
    FiImage,
    FiTag,
    FiType,
    FiFileText,
    FiGlobe,
    FiEye,
    FiCheck,
    FiX,
    FiLoader
} from "react-icons/fi";
import { createBlog } from "@/utils/blogs";

interface BlogFormValues {
    title: string;
    content: string;
    tags: string;
    featured_image: {
        src: string;
        alt: string;
    };
    status: string;
}

const BlogSchema = Yup.object().shape({
    title: Yup.string()
        .min(5, "Title must be at least 5 characters")
        .max(200, "Title cannot exceed 200 characters")
        .required("Title is required"),
    content: Yup.string()
        .min(100, "Content must be at least 100 characters")
        .required("Content is required"),
    tags: Yup.string()
        .max(500, "Tags too long")
        .test(
            "tags-format",
            "Tags must be comma-separated (max 10 tags)",
            (value) => {
                if (!value) return true;
                const tags = value.split(",").map(tag => tag.trim()).filter(tag => tag);
                return tags.length <= 10;
            }
        ),
    "featured_image.src": Yup.string().url("Must be a valid URL"),
    "featured_image.alt": Yup.string().max(200, "Alt text too long"),
    status: Yup.string().oneOf(["draft", "published"]).required("Status is required")
});

export default function CreateBlogPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [imageLoading, setImageLoading] = useState(false);

    const handleSubmit = async (values: BlogFormValues, status: string = values.status) => {
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            const tagsArray = values.tags
                ? values.tags.split(",")
                    .map(tag => tag.trim().toLowerCase())
                    .filter(tag => tag)
                : [];

            const blogData = {
                title: values.title.trim(),
                content: values.content.trim(),
                tags: tagsArray.length > 0 ? tagsArray : [],
                featured_image: {
                    url: values.featured_image.src.trim(),
                    alt: values.featured_image.alt.trim() || values.title.trim()
                },
                status: status
            };

            const response = await createBlog(blogData);

            if (!response.success) {
                throw new Error(response.message || 'Failed to create blog');
            }

            setSuccess(status === "published"
                ? "Blog published successfully! Redirecting..."
                : "Blog saved as draft! Redirecting..."
            );

            setTimeout(() => {
                router.push("/dashboard");
            }, 2000);

        } catch (error: any) {
            console.error('Blog creation failed:', error);
            setError(error.message || 'Failed to create blog. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageChange = async (src: string, setFieldValue: any) => {
        if (!src) {
            setPreviewImage(null);
            return;
        }

        setImageLoading(true);
        try {
            // Create an image element to test if URL is valid
            const img = new Image();
            img.onload = () => {
                setPreviewImage(src);
                setImageLoading(false);
            };
            img.onerror = () => {
                setPreviewImage(null);
                setImageLoading(false);
            };
            img.src = src;
        } catch {
            setPreviewImage(null);
            setImageLoading(false);
        }
    };

    const getTagsArray = (tagsString: string) => {
        if (!tagsString) return [];
        return tagsString.split(",").map(tag => tag.trim()).filter(tag => tag);
    };

    const initialValues: BlogFormValues = {
        title: "",
        content: "",
        tags: "",
        featured_image: {
            src: "",
            alt: ""
        },
        status: "published"
    };

    return (
        <div className="w-full bg-white h-[calc(100vh-80px)] overflow-y-auto">
            <div className="px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors duration-200"
                    >
                        <FiArrowLeft className="h-5 w-5 mr-2" />
                        Back to Dashboard
                    </button>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Blog Post</h1>
                        <p className="text-gray-600">
                            Share your thoughts and ideas with the world. Write something amazing!
                        </p>
                    </div>
                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={BlogSchema}
                    onSubmit={(values) => handleSubmit(values)}
                >
                    {({ values, setFieldValue, errors, touched }) => (
                        <Form className="space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                                    <FiX className="text-red-500 flex-shrink-0" />
                                    <p className="text-red-700">{error}</p>
                                </div>
                            )}

                            {success && (
                                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                                    <FiCheck className="text-green-500 flex-shrink-0" />
                                    <p className="text-green-700">{success}</p>
                                </div>
                            )}

                            {/* Main Content Card */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                                {/* Title */}
                                <div className="mb-6">
                                    <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-2">
                                        Blog Title *
                                    </label>
                                    <div className="relative">
                                        <FiType className="absolute left-4 top-4 text-gray-400 z-10" />
                                        <Field
                                            id="title"
                                            name="title"
                                            type="text"
                                            placeholder="Enter a compelling title that captures your readers' attention..."
                                            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700 text-lg transition-all duration-200"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center mt-2">
                                        <ErrorMessage name="title" component="div" className="text-sm text-red-600" />
                                        <span className={`text-sm ${values.title.length > 200 ? 'text-red-600' :
                                            values.title.length > 150 ? 'text-yellow-600' : 'text-gray-500'}`}>
                                            {values.title.length}/200
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="mb-6">
                                    <label htmlFor="content" className="block text-sm font-semibold text-gray-900 mb-2">
                                        Content *
                                    </label>
                                    <div className="relative">
                                        <FiFileText className="absolute left-4 top-4 text-gray-400 z-10" />
                                        <Field
                                            as="textarea"
                                            id="content"
                                            name="content"
                                            rows={16}
                                            placeholder="Write your blog content here... Share your insights, experiences, and ideas. Make it engaging and valuable for your readers."
                                            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700 resize-vertical transition-all duration-200"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center mt-2">
                                        <ErrorMessage name="content" component="div" className="text-sm text-red-600" />
                                        <span className={`text-sm ${values.content.length < 100 ? 'text-red-600' :
                                            values.content.length >= 100 ? 'text-green-600' : 'text-gray-500'}`}>
                                            {values.content.length} characters {values.content.length < 100 && `(${100 - values.content.length} more needed)`}
                                        </span>
                                    </div>
                                </div>

                                {/* Tags */}
                                <div className="mb-6">
                                    <label htmlFor="tags" className="block text-sm font-semibold text-gray-900 mb-2">
                                        Tags
                                    </label>
                                    <div className="relative">
                                        <FiTag className="absolute left-4 top-4 text-gray-400 z-10" />
                                        <Field
                                            id="tags"
                                            name="tags"
                                            type="text"
                                            placeholder="technology, programming, web-development, react, javascript"
                                            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700 transition-all duration-200"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center mt-2">
                                        <ErrorMessage name="tags" component="div" className="text-sm text-red-600" />
                                        <span className={`text-sm ${getTagsArray(values.tags).length > 10 ? 'text-red-600' : 'text-gray-500'}`}>
                                            {getTagsArray(values.tags).length}/10 tags
                                        </span>
                                    </div>
                                    {values.tags && (
                                        <div className="flex flex-wrap gap-2 mt-3">
                                            {getTagsArray(values.tags).slice(0, 10).map((tag, index) => (
                                                <span
                                                    key={index}
                                                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-xs text-gray-500 mt-2">
                                        Separate tags with commas. Use relevant keywords that describe your content.
                                    </p>
                                </div>
                            </div>

                            {/* Featured Image Card */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-6">Featured Image (Optional)</h3>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="space-y-6">
                                        {/* Featured Image URL */}
                                        <div>
                                            <label htmlFor="featured_image.src" className="block text-sm font-medium text-gray-700 mb-2">
                                                Image URL
                                            </label>
                                            <div className="relative">
                                                <FiImage className="absolute left-4 top-4 text-gray-400 z-10" />
                                                <Field
                                                    id="featured_image.src"
                                                    name="featured_image.src"
                                                    type="url"
                                                    placeholder="https://example.com/image.jpg"
                                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700 transition-all duration-200"
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                        setFieldValue("featured_image.src", e.target.value);
                                                        handleImageChange(e.target.value, setFieldValue);
                                                    }}
                                                />
                                            </div>
                                            <ErrorMessage name="featured_image.src" component="div" className="text-sm text-red-600 mt-1" />
                                        </div>

                                        {/* Featured Image Alt Text */}
                                        <div>
                                            <label htmlFor="featured_image.alt" className="block text-sm font-medium text-gray-700 mb-2">
                                                Image Description
                                            </label>
                                            <div className="relative">
                                                <FiImage className="absolute left-4 top-4 text-gray-400 z-10" />
                                                <Field
                                                    id="featured_image.alt"
                                                    name="featured_image.alt"
                                                    type="text"
                                                    placeholder="Describe the image for accessibility..."
                                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-700 focus:border-gray-700 transition-all duration-200"
                                                />
                                            </div>
                                            <ErrorMessage name="featured_image.alt" component="div" className="text-sm text-red-600 mt-1" />
                                            <p className="text-xs text-gray-500 mt-1">
                                                Helps screen readers and improves SEO. If empty, will use the blog title.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Image Preview */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Preview
                                        </label>
                                        <div className="border border-gray-300 rounded-lg p-4 h-48 flex items-center justify-center bg-gray-50">
                                            {imageLoading ? (
                                                <div className="flex items-center gap-2 text-gray-500">
                                                    <FiLoader className="animate-spin" />
                                                    Loading image...
                                                </div>
                                            ) : previewImage ? (
                                                <img
                                                    src={previewImage}
                                                    alt="Preview"
                                                    className="max-w-full max-h-full object-contain rounded"
                                                    onError={() => setPreviewImage(null)}
                                                />
                                            ) : values.featured_image.src ? (
                                                <div className="text-center text-gray-500">
                                                    <FiX className="mx-auto mb-2" />
                                                    <p className="text-sm">Failed to load image</p>
                                                </div>
                                            ) : (
                                                <div className="text-center text-gray-400">
                                                    <FiImage className="mx-auto mb-2 text-2xl" />
                                                    <p className="text-sm">No image selected</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button
                                        type="button"
                                        onClick={() => router.back()}
                                        disabled={isSubmitting}
                                        className="py-4 px-6 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleSubmit(values, "published")}
                                        disabled={isSubmitting || Object.keys(errors).length > 0}
                                        className="py-4 px-6 bg-gradient-to-r from-gray-700 to-gray-900 text-white rounded-lg hover:from-gray-800 hover:to-black transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 font-medium shadow-lg"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <FiLoader className="animate-spin" />
                                                Publishing...
                                            </>
                                        ) : (
                                            <>
                                                <FiGlobe className="h-4 w-4" />
                                                Publish Now
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Validation Summary */}
                                {Object.keys(errors).length > 0 && (
                                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <FiX className="text-yellow-600" />
                                            <span className="text-sm font-medium text-yellow-800">
                                                Please fix the following issues:
                                            </span>
                                        </div>
                                        <ul className="text-sm text-yellow-700 space-y-1">
                                            {Object.entries(errors).map(([field, error]) => (
                                                <li key={field}>• {error as string}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}