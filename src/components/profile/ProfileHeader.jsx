import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Camera, Settings, Edit, Trash2, Loader2 } from "lucide-react";
import {
  getProxiedImageUrl,
  handleFileUpload,
  deleteProfilePicture,
} from "@/api/user/user";
import { toast } from "sonner";

export default function ProfileHeader({
  userData,
  isUploading,
  setIsUploading,
  onUserDataUpdate,
  onShowChangePasswordModal,
}) {
  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await handleFileUpload(file);
      console.log("Upload result:", result);
      onUserDataUpdate();
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Failed to upload profile picture");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!userData?.profilePicture?.filepath) {
      return;
    }

    setIsUploading(true);
    try {
      await deleteProfilePicture();
      onUserDataUpdate();
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete profile picture");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mb-6 py-8">
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4">
            <Avatar className="w-32 h-32 border-4 border-purple-200 shadow-lg">
              <AvatarImage
                src={
                  userData?.profilePicture?.filepath
                    ? getProxiedImageUrl(userData?.profilePicture?.filepath)
                    : null
                }
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
              />
              <AvatarFallback className="text-3xl font-bold bg-purple-100 text-purple-700">
                {userData?.firstName?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            {isUploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>

          <h2 className="text-4xl font-bold mb-2 text-gray-900">
            {userData?.firstName + " " + userData?.lastName || "Welcome"}
          </h2>
          <p className="text-gray-600 text-xl mb-4">
            {userData?.email || "athlete@adaptiq.com"}
          </p>

          {/* Settings Menu */}
          {userData?.authProviders?.some(
            (auth) => auth.provider === "PASSWORD"
          ) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Settings className="w-5 h-5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-56">
                <DropdownMenuItem
                  onClick={() =>
                    document.getElementById("profile-upload").click()
                  }
                  disabled={isUploading}
                  className="cursor-pointer"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Change profile picture
                </DropdownMenuItem>
                {userData?.profilePicture?.filepath && (
                  <DropdownMenuItem
                    onClick={handleDeleteProfilePicture}
                    disabled={isUploading}
                    className="cursor-pointer text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove profile picture
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onShowChangePasswordModal}
                  className="cursor-pointer"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Change password
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <input
            id="profile-upload"
            type="file"
            onChange={handleUpload}
            accept="image/*"
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
