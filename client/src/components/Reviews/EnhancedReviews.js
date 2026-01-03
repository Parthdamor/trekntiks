import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Star, 
  ThumbsUp, 
  MessageCircle, 
  Filter, 
  ChevronDown,
  Camera,
  X,
  Send,
  Heart,
  Flag,
  MoreHorizontal,
  CheckCircle,
  Clock
} from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../UI/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const EnhancedReviews = ({ eventId, canReview = false, showStats = true }) => {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [sortBy, setSortBy] = useState('newest');
  const [filterRating, setFilterRating] = useState('all');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
    photos: []
  });
  const [photoFiles, setPhotoFiles] = useState([]);

  // Fetch reviews
  const { data: reviewsData, isLoading } = useQuery(
    ['eventReviews', eventId, sortBy, filterRating],
    () => reviewsAPI.getEventReviews(eventId, { 
      sortBy, 
      rating: filterRating !== 'all' ? filterRating : undefined,
      limit: 20 
    }),
    {
      enabled: !!eventId,
    }
  );

  // Create review mutation
  const createReviewMutation = useMutation(
    (reviewData) => reviewsAPI.createReview(reviewData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['eventReviews', eventId]);
        setShowReviewForm(false);
        setReviewForm({ rating: 5, comment: '', photos: [] });
        setPhotoFiles([]);
        toast.success('Review submitted successfully! It will be visible after approval.');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit review');
      },
    }
  );

  // Like review mutation
  const likeReviewMutation = useMutation(
    (reviewId) => reviewsAPI.likeReview(reviewId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['eventReviews', eventId]);
      },
    }
  );

  const reviews = reviewsData?.data?.reviews || [];
  const stats = reviewsData?.data?.stats || {};

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    const formData = new FormData();
    formData.append('eventId', eventId);
    formData.append('rating', reviewForm.rating);
    formData.append('comment', reviewForm.comment);
    
    // Add photos
    photoFiles.forEach((file, index) => {
      formData.append(`photos`, file);
    });

    createReviewMutation.mutate(formData);
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + photoFiles.length > 5) {
      toast.error('Maximum 5 photos allowed');
      return;
    }
    
    setPhotoFiles(prev => [...prev, ...files]);
  };

  const removePhoto = (index) => {
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const renderStars = (rating, interactive = false, onRatingChange = null) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= rating
                ? 'text-yellow-400 fill-current'
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
          />
        ))}
      </div>
    );
  };

  const renderRatingStats = () => {
    if (!showStats || !stats.totalReviews) return null;

    return (
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">
              {stats.averageRating?.toFixed(1) || '0.0'}
            </div>
            <div className="flex items-center justify-center mb-1">
              {renderStars(Math.round(stats.averageRating || 0))}
            </div>
            <div className="text-sm text-gray-600">
              {stats.totalReviews} {stats.totalReviews === 1 ? 'review' : 'reviews'}
            </div>
          </div>
          
          <div className="flex-1 ml-6">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div key={rating} className="flex items-center mb-1">
                <span className="text-sm text-gray-600 w-8">{rating}</span>
                <Star className="h-3 w-3 text-yellow-400 fill-current mr-2" />
                <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full"
                    style={{
                      width: `${((stats.ratingDistribution?.[rating] || 0) / stats.totalReviews) * 100}%`
                    }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-8">
                  {stats.ratingDistribution?.[rating] || 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Rating Statistics */}
      {renderRatingStats()}

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm border border-gray-300 rounded-md px-3 py-1"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Star className="h-4 w-4 text-gray-500" />
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="text-sm border border-gray-300 rounded-md px-3 py-1"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {canReview && isAuthenticated && (
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="btn btn-primary"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Write Review
          </button>
        )}
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Write a Review</h3>
          
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              {renderStars(reviewForm.rating, true, (rating) => 
                setReviewForm(prev => ({ ...prev, rating }))
              )}
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                placeholder="Share your experience with this event..."
                rows={4}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>

            {/* Photo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photos (Optional)
              </label>
              
              <div className="flex items-center space-x-4">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                    <Camera className="h-4 w-4 mr-2" />
                    <span className="text-sm">Add Photos</span>
                  </div>
                </label>
                
                <span className="text-xs text-gray-500">
                  Max 5 photos, 5MB each
                </span>
              </div>

              {/* Photo Previews */}
              {photoFiles.length > 0 && (
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {photoFiles.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-16 object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createReviewMutation.isLoading}
                className="btn btn-primary"
              >
                {createReviewMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8">
          <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
          <p className="text-gray-600">Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white border border-gray-200 rounded-lg p-6">
              {/* Review Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {review.user?.firstName?.[0]}{review.user?.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {review.user?.firstName} {review.user?.lastName}
                    </div>
                    <div className="flex items-center space-x-2">
                      {renderStars(review.rating)}
                      <span className="text-sm text-gray-500">
                        {format(new Date(review.createdAt), 'MMM dd, yyyy')}
                      </span>
                      {review.isApproved ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-500" />
                      )}
                    </div>
                  </div>
                </div>
                
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>

              {/* Review Content */}
              <div className="mb-4">
                <p className="text-gray-700 leading-relaxed">{review.comment}</p>
              </div>

              {/* Review Photos */}
              {review.photos && review.photos.length > 0 && (
                <div className="mb-4">
                  <div className="grid grid-cols-4 gap-2">
                    {review.photos.map((photo, index) => (
                      <img
                        key={index}
                        src={photo.url}
                        alt={`Review photo ${index + 1}`}
                        className="w-full h-20 object-cover rounded-md cursor-pointer hover:opacity-90"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Review Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => likeReviewMutation.mutate(review.id)}
                    className="flex items-center space-x-1 text-gray-500 hover:text-primary-600 transition-colors"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span className="text-sm">{review.likesCount || 0}</span>
                  </button>
                  
                  <button className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors">
                    <Heart className="h-4 w-4" />
                    <span className="text-sm">Helpful</span>
                  </button>
                </div>
                
                <button className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 transition-colors">
                  <Flag className="h-4 w-4" />
                  <span className="text-sm">Report</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EnhancedReviews;