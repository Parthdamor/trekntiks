import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Heart, UserPlus, Share2, Users } from 'lucide-react';
import { socialAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const SocialActions = ({ eventId, organizerId, className = '' }) => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [showShareMenu, setShowShareMenu] = useState(false);

  // Get social status
  const { data: socialStatus } = useQuery(
    ['socialStatus', eventId],
    () => socialAPI.getSocialStatus(eventId),
    {
      enabled: !!eventId && isAuthenticated,
    }
  );

  // Wishlist mutations
  const addToWishlistMutation = useMutation(
    () => socialAPI.addToWishlist(eventId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['socialStatus', eventId]);
        toast.success('Added to wishlist!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add to wishlist');
      },
    }
  );

  const removeFromWishlistMutation = useMutation(
    () => socialAPI.removeFromWishlist(eventId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['socialStatus', eventId]);
        toast.success('Removed from wishlist');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to remove from wishlist');
      },
    }
  );

  // Follow mutations
  const followOrganizerMutation = useMutation(
    () => socialAPI.followOrganizer(organizerId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['socialStatus', eventId]);
        toast.success('Following organizer!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to follow organizer');
      },
    }
  );

  const unfollowOrganizerMutation = useMutation(
    () => socialAPI.unfollowOrganizer(organizerId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['socialStatus', eventId]);
        toast.success('Unfollowed organizer');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to unfollow organizer');
      },
    }
  );

  // Share mutation
  const shareEventMutation = useMutation(
    (platform) => socialAPI.shareEvent(eventId, platform),
    {
      onSuccess: (response, platform) => {
        if (platform === 'copy') {
          navigator.clipboard.writeText(response.data.eventUrl);
          toast.success('Link copied to clipboard!');
        } else {
          window.open(response.data.shareUrl, '_blank', 'width=600,height=400');
        }
      },
      onError: () => {
        toast.error('Failed to share event');
      },
    }
  );

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add to wishlist');
      return;
    }

    if (socialStatus?.data?.isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };

  const handleFollowToggle = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to follow organizers');
      return;
    }

    if (socialStatus?.data?.isFollowingOrganizer) {
      unfollowOrganizerMutation.mutate();
    } else {
      followOrganizerMutation.mutate();
    }
  };

  const handleShare = (platform) => {
    shareEventMutation.mutate(platform);
    setShowShareMenu(false);
  };

  const isInWishlist = socialStatus?.data?.isInWishlist || false;
  const isFollowingOrganizer = socialStatus?.data?.isFollowingOrganizer || false;

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isInWishlist
            ? 'bg-red-50 text-red-600 hover:bg-red-100'
            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
        }`}
        title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart
          className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`}
        />
        <span className="hidden sm:inline">
          {isInWishlist ? 'Wishlisted' : 'Wishlist'}
        </span>
      </button>

      {/* Follow Button */}
      {organizerId && (
        <button
          onClick={handleFollowToggle}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isFollowingOrganizer
              ? 'bg-primary-50 text-primary-600 hover:bg-primary-100'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
          }`}
          title={isFollowingOrganizer ? 'Unfollow organizer' : 'Follow organizer'}
        >
          <UserPlus className="h-4 w-4" />
          <span className="hidden sm:inline">
            {isFollowingOrganizer ? 'Following' : 'Follow'}
          </span>
        </button>
      )}

      {/* Share Button */}
      <div className="relative">
        <button
          onClick={() => setShowShareMenu(!showShareMenu)}
          className="flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
          title="Share event"
        >
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share</span>
        </button>

        {/* Share Menu */}
        {showShareMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
            <button
              onClick={() => handleShare('facebook')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Share on Facebook
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Share on Twitter
            </button>
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Share on WhatsApp
            </button>
            <button
              onClick={() => handleShare('linkedin')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Share on LinkedIn
            </button>
            <button
              onClick={() => handleShare('email')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Share via Email
            </button>
            <hr className="my-1" />
            <button
              onClick={() => handleShare('copy')}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Copy Link
            </button>
          </div>
        )}
      </div>

      {/* Click outside to close share menu */}
      {showShareMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowShareMenu(false)}
        />
      )}
    </div>
  );
};

export default SocialActions;