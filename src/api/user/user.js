import { toast } from "sonner";

const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export async function getUser() {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("No authentication token found");
  }

  const response = await fetch(`${API_URL}/user/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let data;

  try {
    data = await response.json();
  } catch (err) {
    throw new Error("Invalid JSON response from server", err);
  }

  if (!response.ok) {
    const error = new Error(data.message || "Get user failed");
    error.code = data.code;
    throw error;
  }

  return data; // Should contain user info
}

// Handle file upload
export const handleFileUpload = async (file) => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    toast.error("No authentication token found");
    throw new Error("No authentication token found");
  }

  if (!file) {
    toast.error("No file selected");
    throw new Error("No file selected");
  }

  // Check file type
  if (!file.type.startsWith("image/")) {
    toast.error("Please select an image file");
    throw new Error("Invalid file type");
  }

  // Check file size (e.g., max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    toast.error("File size should be less than 5MB");
    throw new Error("File too large");
  }

  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append("profilePicture", file);

    // Upload to your backend API
    // IMPORTANT: Don't set Content-Type header for FormData - let browser set it automatically
    const response = await fetch(`${API_URL}/user/upload-profile-picture`, {
      method: "POST",
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
        // DO NOT set Content-Type - browser will set multipart/form-data with boundary
      },
    });

    // Try to get response body for debugging
    let responseText;
    try {
      responseText = await response.clone().text();
    } catch (error) {
      console.error("Error cloning response:", error);
      // do nothing
    }

    if (!response.ok) {
      // Try to parse error response
      let errorMessage = `Upload failed: ${response.status} ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        // If response is not JSON, use the text we got
        if (responseText) {
          errorMessage = responseText;
        }
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();

    toast.success("Profile picture updated successfully!");

    return result;
  } catch (error) {
    console.error("Upload failed:", error);

    // More specific error messages
    if (error.message.includes("Failed to fetch")) {
      toast.error("Network error. Please check your connection.");
    } else if (error.message.includes("400")) {
      toast.error("Bad request. Please check file format and size.");
    } else {
      toast.error("Failed to upload image. Please try again.");
    }

    throw error;
  }
};

// Function to create a proxy URL for Google images with high quality
export const getProxiedImageUrl = (url) => {
  if (!url) {
    return null;
  }

  // For Google Cloud Storage images - handle CORS issues
  if (url.includes("storage.googleapis.com")) {
    // Use your backend as a proxy to avoid CORS issues
    const proxyUrl = `${API_URL}/user/proxy-image?url=${encodeURIComponent(
      url
    )}`;
    return proxyUrl;
  }

  // For Google profile pictures (from Google accounts)
  if (
    url.includes("lh3.googleusercontent.com") ||
    url.includes("lh4.googleusercontent.com") ||
    url.includes("lh5.googleusercontent.com") ||
    url.includes("lh6.googleusercontent.com")
  ) {
    // Remove size parameters and request original size
    const baseUrl = url.split("=")[0];
    const highResUrl = `${baseUrl}=s512-c`; // 512px size, cropped and centered
    return highResUrl;
  }

  return url;
};

// Delete profile picture
export const deleteProfilePicture = async () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    toast.error("No authentication token found");
    throw new Error("No authentication token found");
  }

  try {
    const response = await fetch(`${API_URL}/user/profile-picture`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    let data;
    try {
      data = await response.json();
    } catch (err) {
      throw new Error("Invalid JSON response from server", err);
    }

    if (!response.ok) {
      const error = new Error(data.message || "Delete profile picture failed");
      error.code = data.code;
      throw error;
    }

    toast.success("Profile picture deleted successfully!");

    return data;
  } catch (error) {
    console.error("Delete failed:", error);

    // More specific error messages
    if (error.message.includes("Failed to fetch")) {
      toast.error("Network error. Please check your connection.");
    } else if (error.message.includes("404")) {
      toast.error("No profile picture found to delete.");
    } else {
      toast.error("Failed to delete profile picture. Please try again.");
    }

    throw error;
  }
};

export const deleteAccount = async () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    toast.error("No authentication token found");
    throw new Error("No authentication token found");
  }

  try {
    const response = await fetch(`${API_URL}/user/delete`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = new Error("Delete account failed");
      error.code = response.code;
      throw error;
    }

    return {
      success: true,
      message: "Account deleted successfully! You will be logged out.",
    };
  } catch (error) {
    console.error("Delete failed:", error);
    throw error;
  }
};

export const createPortalSession = async () => {
  try {
    const response = await fetch(
      `${API_URL}/api/payment/create-portal-session`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to create portal session");
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error("Error creating portal session:", error);
    throw error;
  }
};

export const updateNotificationSetting = async (enabled) => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    toast.error("No authentication token found");
    throw new Error("No authentication token found");
  }

  try {
    const response = await fetch(`${API_URL}/user/notifications`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ notifications: enabled }),
    });

    if (!response.ok) {
      throw new Error("Failed to update notification setting");
    }

    return response.json();
  } catch (error) {
    console.error("Update failed:", error);
    throw error;
  }
};
