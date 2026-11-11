import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import UserAvatar from "../components/UserAvatar";
import { CameraIcon, TrashIcon, CheckIcon } from "../components/Icons";
import { API_BASE_URL } from "../pages/config";

interface ProfileData {
  id: number;
  name: string;
  email: string;
  education?: string | null;
  course?: string | null;
  graduation_year?: number | null;
  profile_image?: string | null;
}

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================
  // FETCH PROFILE
  // =========================================

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProfile(response.data);
      } catch (err) {
        console.error("Profile error:", err);

        if (axios.isAxiosError(err)) {
          if (err.response?.status === 401) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }

          setError(
            err.response?.data?.detail || "Unable to load profile."
          );
        } else {
          setError("Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // =========================================
  // SELECT PROFILE PHOTO
  // =========================================

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPEG, PNG, or WebP).");
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setError("");
    setMessage("");
  };

  // =========================================
  // UPLOAD PROFILE PHOTO
  // =========================================

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select an image first.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const formData = new FormData();
    formData.append("photo", selectedFile);

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/profile/photo`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        response.data.message || "Profile photo updated successfully."
      );

      setProfile((previous) => {
        if (!previous) {
          return previous;
        }

        return {
          ...previous,
          profile_image: response.data.profile_image,
        };
      });

      setSelectedFile(null);
    } catch (err) {
      console.error("Photo upload error:", err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail || "Unable to upload profile photo."
        );
      } else {
        setError("Something went wrong while uploading photo.");
      }
    } finally {
      setUploading(false);
    }
  };

  // =========================================
  // DELETE PROFILE PHOTO
  // =========================================

  const handleDeletePhoto = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your profile photo?"
    );

    if (!confirmed) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setDeleting(true);
    setError("");
    setMessage("");

    try {
      const response = await axios.delete(
        `${API_BASE_URL}/profile/photo`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(
        response.data.message || "Profile photo deleted successfully."
      );

      setProfile((previous) => {
        if (!previous) {
          return previous;
        }

        return {
          ...previous,
          profile_image: null,
        };
      });

      setSelectedFile(null);
    } catch (err) {
      console.error("Photo delete error:", err);

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail || "Unable to delete profile photo."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setDeleting(false);
    }
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="dashboard-content">
            <div className="dashboard-loading">
              <div className="loading-spinner" />
              <h2>Loading profile details...</h2>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // =========================================
  // PROFILE NOT FOUND
  // =========================================

  if (!profile) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <div className="dashboard-main">
          <Topbar />
          <main className="dashboard-content">
            <div className="error-message">
              {error || "Profile could not be loaded."}
            </div>
          </main>
        </div>
      </div>
    );
  }

  const imageUrl = profile.profile_image
    ? `${API_BASE_URL}/${profile.profile_image}`
    : null;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <Topbar />

        <main className="dashboard-content">
          <div className="profile-page">
            {/* PAGE HEADER */}
            <div className="profile-page-header">
              <div>
                <span className="panel-kicker">USER CREDENTIALS</span>
                <h1>Account Profile</h1>
                <p>Manage your verified identity, credentials, and avatar.</p>
              </div>
            </div>

            {/* FEEDBACK MESSAGES */}
            {message && (
              <div className="success-message">
                <CheckIcon size={16} />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="error-message">
                <span>{error}</span>
              </div>
            )}

            {/* PROFILE CARD */}
            <div className="profile-main-card">
              {/* LEFT SIDE: AVATAR & CONTROLS */}
              <div className="profile-photo-section">
                <div className="profile-photo-wrapper">
                  <UserAvatar
                    name={profile.name || "User"}
                    src={imageUrl}
                    size="xl"
                  />
                </div>

                <h2>{profile.name || "User"}</h2>
                <p className="profile-email">{profile.email}</p>

                {/* PHOTO CONTROLS */}
                <div className="profile-upload">
                  <label
                    htmlFor="profile-photo-input"
                    className="profile-upload-button"
                  >
                    <CameraIcon size={16} />
                    <span>Choose Photo</span>
                  </label>

                  <input
                    id="profile-photo-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    hidden
                  />

                  {selectedFile && (
                    <div className="selected-file-wrapper">
                      <p className="selected-file">{selectedFile.name}</p>
                      <button
                        type="button"
                        className="dashboard-primary-button"
                        onClick={handleUpload}
                        disabled={uploading}
                      >
                        {uploading ? "Uploading..." : "Save Photo"}
                      </button>
                    </div>
                  )}

                  {imageUrl && (
                    <button
                      type="button"
                      className="profile-delete-button"
                      onClick={handleDeletePhoto}
                      disabled={deleting}
                    >
                      <TrashIcon size={15} />
                      <span>{deleting ? "Deleting..." : "Delete Photo"}</span>
                    </button>
                  )}
                </div>

                <small className="profile-photo-note">
                  JPEG, PNG, or WebP. Max 5 MB.
                </small>
              </div>

              {/* RIGHT SIDE: INFORMATION */}
              <div className="profile-information">
                <span className="panel-kicker">ACADEMIC & PROFESSIONAL DETAILS</span>
                <h2>Personal Information</h2>
                <p className="profile-information-subtitle">
                  Information recorded during registration used for model alignment.
                </p>

                <div className="profile-info-grid">
                  <div className="profile-info-item">
                    <span>Full Name</span>
                    <strong>{profile.name || "--"}</strong>
                  </div>

                  <div className="profile-info-item">
                    <span>Email Address</span>
                    <strong>{profile.email || "--"}</strong>
                  </div>

                  <div className="profile-info-item">
                    <span>Education Level</span>
                    <strong>{profile.education || "--"}</strong>
                  </div>

                  <div className="profile-info-item">
                    <span>Course / Branch</span>
                    <strong>{profile.course || "--"}</strong>
                  </div>

                  <div className="profile-info-item">
                    <span>Graduation Year</span>
                    <strong>{profile.graduation_year || "--"}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;
