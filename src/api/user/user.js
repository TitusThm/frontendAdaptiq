import { toast } from "sonner";

const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export async function getUser() {
  console.log("HANDLE GET USER");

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
  console.log("RESPONSE", response);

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

  console.log("Uploading file:", {
    name: file.name,
    type: file.type,
    size: file.size,
    apiUrl: `${API_URL}/user/upload-profile-picture`,
  });

  console.log("API_URL environment variable:", API_URL);

  try {
    // Create FormData for file upload
    const formData = new FormData();
    formData.append("profilePicture", file);

    // If above doesn't work, try these alternatives:
    // formData.append("file", file);
    // formData.append("image", file);
    // formData.append("avatar", file);

    // Debug: Log FormData contents
    console.log("FormData entries:");
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    // Additional debugging - check if FormData has the file
    console.log("FormData has profilePicture:", formData.has("profilePicture"));
    console.log("FormData get profilePicture:", formData.get("profilePicture"));

    // Debug the file object itself
    console.log("File object details:", {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
    });

    console.log(
      "About to send request to:",
      `${API_URL}/user/upload-profile-picture`
    );
    console.log("Request headers will be:", {
      Authorization: `Bearer ${token}`,
      // Content-Type will be set automatically by browser
    });

    // Log the actual request being made
    console.log("Request method: POST");
    console.log("Request body type:", formData.constructor.name);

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

    console.log("Upload response status:", response.status);
    console.log("Upload response headers:", [...response.headers.entries()]);

    // Try to get response body for debugging
    let responseText;
    try {
      responseText = await response.clone().text();
      console.log("Response body:", responseText);
    } catch {
      console.log("Could not read response body");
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
    console.log("Upload successful:", result);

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
  console.log("=== getProxiedImageUrl called ===");
  console.log("Input URL:", url);

  if (!url) {
    console.log("No URL provided, returning null");
    return null;
  }

  // For Google Cloud Storage images - handle CORS issues
  if (url.includes("storage.googleapis.com")) {
    console.log("GCS image detected, creating proxy URL");
    // Use your backend as a proxy to avoid CORS issues
    const proxyUrl = `${API_URL}/user/proxy-image?url=${encodeURIComponent(
      url
    )}`;
    console.log("Proxy URL created:", proxyUrl);
    console.log("Original URL (encoded):", encodeURIComponent(url));
    return proxyUrl;
  }

  // For Google profile pictures (from Google accounts)
  if (
    url.includes("lh3.googleusercontent.com") ||
    url.includes("lh4.googleusercontent.com") ||
    url.includes("lh5.googleusercontent.com") ||
    url.includes("lh6.googleusercontent.com")
  ) {
    console.log("Google profile picture detected");
    // Remove size parameters and request original size
    const baseUrl = url.split("=")[0];
    const highResUrl = `${baseUrl}=s512-c`; // 512px size, cropped and centered
    console.log("High-res Google URL:", highResUrl);
    return highResUrl;
  }

  console.log("Direct URL returned:", url);
  return url;
};

// Delete profile picture
export const deleteProfilePicture = async () => {
  console.log("HANDLE DELETE PROFILE PICTURE");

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
    console.log("Delete successful:", data);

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
  console.log("HANDLE DELETE ACCOUNT");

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

// Change password
export const changePassword = async (oldPassword, newPassword) => {
  console.log("HANDLE CHANGE PASSWORD");

  const token = localStorage.getItem("authToken");

  if (!token) {
    toast.error("No authentication token found");
    throw new Error("No authentication token found");
  }

  try {
    const response = await fetch(`${API_URL}/user/change-password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        oldPassword,
        newPassword,
      }),
    });

    let data;
    try {
      data = await response.json();
    } catch (err) {
      throw new Error("Invalid JSON response from server", err);
    }

    if (!response.ok) {
      const error = new Error(data.message || "Change password failed");
      error.code = data.code;
      throw error;
    }

    toast.success("Password changed successfully!");
    console.log("Password change successful:", data);

    return data;
  } catch (error) {
    console.error("Password change failed:", error);

    // More specific error messages
    if (error.message.includes("Failed to fetch")) {
      toast.error("Network error. Please check your connection.");
    } else if (error.message.includes("401")) {
      toast.error("Current password is incorrect.");
    } else if (error.message.includes("400")) {
      toast.error("Invalid password format. Please check your input.");
    } else {
      toast.error(
        error.message || "Failed to change password. Please try again."
      );
    }

    throw error;
  }
};
