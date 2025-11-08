import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api";
import { useMainContext } from "../../mainContext";
import { usePopup } from "../../components/Layout/PopupContext";
import "./ProfileReviews.css";

const ProfileReviews = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useMainContext();
  const { showNotification } = usePopup();
  const [reviews, setReviews] = useState([]);
  const [workerData, setWorkerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reviews/user/${userId}`);
      setReviews(response.data);
    } catch (error) {
      console.log("Error fetching reviews:", error);
      setError("Failed to load reviews");

      // fallback data (some with photos, some without)
      setReviews([
        {
          id: "1",
          clientName: "Jeremy Alburea",
          service: "Plumbing",
          rating: 4,
          comment:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean commodo ligula eget dolor.",
          images: [], // no photo uploaded
        },
        {
          id: "2",
          clientName: "Darlene Faith",
          service: "Electrical",
          rating: 5,
          comment:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean massa.",
          images: ["https://via.placeholder.com/150"], // has images
        },
      ]);
    }
  };

  const fetchWorkerData = async () => {
    try {
      const response = await api.get(`/user/profile/${userId}`);
      setWorkerData(response.data);
    } catch (error) {
      console.log("Error fetching worker data:", error);
      // fallback data
      setWorkerData({
        firstName: "Juan",
        lastName: "Dela Cruz",
        skills: ["Plumbing", "Electrical"],
        rating: 4.8,
        totalJobs: 3,
        profileImage: "/default-profile.png"
      });
    }
  };

  useEffect(() => {
    fetchReviews();
    fetchWorkerData();
  }, [userId]);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`fas fa-star ${i <= rating ? 'filled' : ''}`}
        ></i>
      );
    }
    return <div className="stars-row">{stars}</div>;
  };

  const handleButtonPress = () => {
    if (userId === user._id) {
      // Edit Profile - navigate to profile edit page
      navigate('/profile/edit');
    } else {
      // This would be for unfavoriting, but since we don't have favorites in this context
      // we'll just show a message
      showNotification("Worker profile viewed", "info", 2000, "Info");
    }
  };

  if (loading) {
    return (
      <div className="profile-reviews-container">
        <div className="loading-container">
          <p>Loading reviews...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-reviews-container">
        <div className="error-container">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-reviews-container">
      {/* Worker Profile Header */}
      <div className="profile-header">
        <img
          src={workerData?.profileImage || "/default-profile.png"}
          alt="Worker Profile"
          className="worker-profile-image"
        />
        <h2 className="worker-name">
          {workerData ? `${workerData.firstName} ${workerData.lastName}` : "Juan Dela Cruz"}
        </h2>
        <p className="worker-skills">
          {workerData?.skills?.join(" • ") || "Plumbing • Electrical"}
        </p>

        <div className="stats-row">
          <div className="stat-item">
            <i className="fas fa-star"></i>
            <span className="stat-text">{workerData?.rating || "4.8"} Rating</span>
          </div>
          <div className="stat-item">
            <span className="stat-text">{workerData?.totalJobs || "3"} Job Orders</span>
          </div>
        </div>

        {/* Dynamic Button (Edit Profile or View Profile) */}
        <button
          className={`edit-button ${userId === user._id ? 'edit-profile' : 'view-profile'}`}
          onClick={handleButtonPress}
        >
          {userId === user._id ? "Edit Profile" : "View Profile"}
        </button>

        {/* Divider below button */}
        <div className="divider"></div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h3 className="reviews-title">Reviews</h3>
        <div className="reviews-list">
          {reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <img
                  src="/default-profile.png"
                  alt="Client Profile"
                  className="client-profile-image"
                />
                <div className="client-info">
                  <h4 className="client-name">{review.clientName}</h4>
                  <p className="client-service">{review.service}</p>
                </div>
              </div>

              <div className="rating-stars">
                {renderStars(review.rating)}
              </div>

              <p className="comment-text">{review.comment}</p>

              {review.images && review.images.length > 0 && (
                <div className="images-row">
                  {review.images.map((imgUrl, idx) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt={`Review ${idx + 1}`}
                      className="review-image"
                    />
                  ))}
                </div>
              )}

              <div className="divider"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileReviews;
