import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit, Trash2, Tag, Palette } from 'lucide-react';
import { categoriesAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Fetch categories
  const { data: categoriesData, isLoading } = useQuery(
    'adminCategories',
    () => categoriesAPI.getCategories()
  );

  // Create category mutation
  const createCategoryMutation = useMutation(
    (categoryData) => categoriesAPI.createCategory(categoryData),
    {
      onSuccess: () => {
        toast.success('Category created successfully!');
        setShowCreateModal(false);
        queryClient.invalidateQueries('adminCategories');
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create category');
      },
    }
  );

  // Update category mutation
  const updateCategoryMutation = useMutation(
    ({ id, data }) => categoriesAPI.updateCategory(id, data),
    {
      onSuccess: () => {
        toast.success('Category updated successfully!');
        setEditingCategory(null);
        queryClient.invalidateQueries('adminCategories');
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update category');
      },
    }
  );

  // Delete category mutation
  const deleteCategoryMutation = useMutation(
    (categoryId) => categoriesAPI.deleteCategory(categoryId),
    {
      onSuccess: () => {
        toast.success('Category deleted successfully!');
        queryClient.invalidateQueries('adminCategories');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete category');
      },
    }
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm();

  const categories = categoriesData?.data || [];

  const onSubmit = (data) => {
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setValue('name', category.name);
    setValue('description', category.description);
    setValue('icon', category.icon);
    setValue('color', category.color);
    setShowCreateModal(true);
  };

  const handleDelete = (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  const resetForm = () => {
    reset();
    setEditingCategory(null);
    setShowCreateModal(false);
  };

  const predefinedColors = [
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3',
    '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43', '#ee5a24', '#0abde3'
  ];

  const predefinedIcons = [
    'fas fa-music', 'fas fa-futbol', 'fas fa-laugh', 'fas fa-theater-masks',
    'fas fa-laptop-code', 'fas fa-utensils', 'fas fa-camera', 'fas fa-paint-brush',
    'fas fa-book', 'fas fa-graduation-cap', 'fas fa-heart', 'fas fa-star'
  ];

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Categories</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Category
          </button>
        </div>

        {/* Categories Grid */}
        <div className="bg-white rounded-lg shadow-sm">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
              <p className="text-gray-600 mb-4">Create your first category to organize events</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn btn-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Category
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
              {categories.map((category) => (
                <div key={category.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: category.color }}
                      >
                        <i className={`${category.icon} text-lg`}></i>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                        <p className="text-sm text-gray-500">{category.eventsCount || 0} events</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Edit Category"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">{category.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                    <span>Color: {category.color}</span>
                    <span>Icon: {category.icon}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create/Edit Category Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingCategory ? 'Edit Category' : 'Create New Category'}
                </h3>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category Name</label>
                    <input
                      {...register('name', { required: 'Category name is required' })}
                      type="text"
                      className="input w-full"
                      placeholder="e.g., Music & Concerts"
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      {...register('description', { required: 'Description is required' })}
                      rows={3}
                      className="input w-full"
                      placeholder="Brief description of this category"
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                    <div className="grid grid-cols-6 gap-2 mb-2">
                      {predefinedIcons.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setValue('icon', icon)}
                          className="p-2 border border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center"
                        >
                          <i className={`${icon} text-lg`}></i>
                        </button>
                      ))}
                    </div>
                    <input
                      {...register('icon', { required: 'Icon is required' })}
                      type="text"
                      className="input w-full"
                      placeholder="e.g., fas fa-music"
                    />
                    {errors.icon && (
                      <p className="mt-1 text-sm text-red-600">{errors.icon.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                    <div className="grid grid-cols-6 gap-2 mb-2">
                      {predefinedColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setValue('color', color)}
                          className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <input
                      {...register('color', { required: 'Color is required' })}
                      type="text"
                      className="input w-full"
                      placeholder="e.g., #ff6b6b"
                    />
                    {errors.color && (
                      <p className="mt-1 text-sm text-red-600">{errors.color.message}</p>
                    )}
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createCategoryMutation.isLoading || updateCategoryMutation.isLoading}
                      className="btn btn-primary"
                    >
                      {createCategoryMutation.isLoading || updateCategoryMutation.isLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : editingCategory ? (
                        'Update Category'
                      ) : (
                        'Create Category'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCategories;