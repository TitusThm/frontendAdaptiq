import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useEffect, useState } from "react";
import {
  getProxiedImageUrl,
  getUser,
  handleFileUpload,
  deleteProfilePicture,
  deleteAccount,
  changePassword,
} from "@/api/user/user";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Camera,
  Trophy,
  Award,
  Zap,
  Mountain,
  Waves,
  Bike,
  User,
  Mail,
  Edit,
  Shield,
  Trash2,
  ChevronRight,
  Calendar,
  Activity,
  Settings,
  Loader2,
  X,
  Upload,
  MoreVertical,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Add this function at the top level, outside the component
const formatQuestionText = (questionId) => {
  const questionMap = {
    fitnessStatus: "What is your current fitness status?",
    workoutFrequency: "How often do you train per week?",
    specialEvent: "What is your fitness goal?",
    sportsToImprove: "Which sports do you want to improve?",
    healthIssues:
      "Do you have any health issues or injuries we should consider?",
    stravaConnection: "Would you like to connect with Strava?",
  };
  return questionMap[questionId] || questionId;
};

const formatAnswer = (question, answer) => {
  if (question === "sportsToImprove") {
    try {
      return JSON.parse(answer);
    } catch {
      return [answer];
    }
  }
  return answer;
};

export default function Profile() {
  const { user: authUser, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  const fetchUserAnswers = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/answers/user", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUserAnswers(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch user answers:", error);
      toast.error("Failed to load your questionnaire answers");
    }
  };

  const fetchUserData = async () => {
    try {
      const data = await getUser();
      console.log("User data:", data);
      console.log("Profile picture URL:", data?.profilePicture?.filepath);
      setUserData(data);
      await fetchUserAnswers(); // Fetch answers after user data is loaded
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authUser) {
      setIsLoading(true);
      fetchUserData();
    }
  }, [authUser]);

  const handleUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await handleFileUpload(file);
      console.log("Upload result:", result);

      // Refresh user data to get the new profile picture
      await fetchUserData();
    } catch (error) {
      console.error("Upload failed:", error);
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

      // Refresh user data to remove the profile picture
      await fetchUserData();
      setShowDeleteModal(false); // Close modal after successful deletion
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      toast.success("Account deleted successfully! You will be logged out.");
      logout();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleDeleteProfilePictureClick = () => {
    handleDeleteProfilePicture();
  };

  const handleDeleteAccountClick = () => {
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handlePasswordChange = () => {
    setShowPasswordModal(true);
    setPasswordData({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleCancelPasswordChange = () => {
    setShowPasswordModal(false);
    setPasswordData({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowOldPassword(false);
    setShowNewPassword(false);
  };

  const handlePasswordInputChange = (field, value) => {
    setPasswordData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/(?=.*\d)/.test(password)) {
      return "Password must contain at least one number";
    }
    return null;
  };

  const handleSubmitPasswordChange = async (e) => {
    e.preventDefault();

    if (
      !passwordData.oldPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    const passwordError = validatePassword(passwordData.newPassword);
    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(passwordData.oldPassword, passwordData.newPassword);
      setShowPasswordModal(false);
      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowOldPassword(false);
      setShowNewPassword(false);
    } catch (error) {
      console.error("Password change failed:", error);
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Mock data for demonstration
  const activityData = [
    { day: "M", activities: [{ duration: 59, type: "swimming" }] },
    {
      day: "T",
      activities: [
        { duration: 45, type: "cycling" },
        { duration: 30, type: "running" },
      ],
    },
    { day: "W", activities: [] },
    { day: "T", activities: [{ duration: 53, type: "multiple" }] },
    { day: "F", activities: [] },
    { day: "S", activities: [{ duration: 32, type: "cycling" }] },
    { day: "S", activities: [] },
  ];

  // Transform answers into the format needed for display
  const personalQuestions = userAnswers.map((answer) => ({
    question: formatQuestionText(answer.question),
    answer: answer.answer,
    answers:
      answer.question === "sportsToImprove"
        ? formatAnswer(answer.question, answer.answer)
        : null,
    color: "bg-purple-600",
  }));

  const awards = [
    { icon: Trophy, color: "text-yellow-500", name: "Achievement" },
    { icon: Award, color: "text-yellow-600", name: "Trophy" },
    { icon: Waves, color: "text-blue-500", name: "Swimming" },
    { icon: Zap, color: "text-gray-600", name: "Speed" },
  ];

  const ActivityIcon = ({ type }) => {
    switch (type) {
      case "swimming":
        return <Waves className="w-4 h-4" />;
      case "cycling":
        return <Bike className="w-4 h-4" />;
      case "running":
        return <User className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case "swimming":
        return "bg-blue-500";
      case "cycling":
        return "bg-green-500";
      case "running":
        return "bg-purple-500";
      case "multiple":
        return "bg-gradient-to-r from-blue-500 via-purple-500 to-green-500";
      default:
        return "bg-gray-400";
    }
  };

  console.log(userData);

  return (
    <div>
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Activity Tracking */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Last 4 weeks</p>
                      <p className="text-4xl font-bold">7</p>
                      <p className="text-sm text-gray-600">Total activities</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <Waves className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="p-2 bg-green-100 rounded-full">
                        <Bike className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="p-2 bg-purple-100 rounded-full">
                        <User className="w-5 h-5 text-purple-600" />
                      </div>
                    </div>
                  </div>

                  {/* Weekly Activity Chart */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-end h-32">
                      {activityData.map((day, index) => (
                        <div
                          key={index}
                          className="flex flex-col items-center gap-2"
                        >
                          <div className="h-20 flex flex-col justify-end">
                            {day.activities.map((activity, actIndex) => (
                              <div
                                key={actIndex}
                                className={`w-4 rounded-sm mb-1 ${getActivityColor(
                                  activity.type
                                )}`}
                                style={{
                                  height: `${Math.max(
                                    activity.duration / 2,
                                    8
                                  )}px`,
                                }}
                              />
                            ))}
                            {day.activities.length > 0 && (
                              <div className="flex items-center gap-1 mt-1">
                                {day.activities.map((activity, actIndex) => (
                                  <div
                                    key={actIndex}
                                    className="w-2 h-2 bg-gray-400 rounded-full"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-xs font-medium">{day.day}</div>
                        </div>
                      ))}
                    </div>

                    {/* Activity Summary */}
                    <div className="flex gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-2 bg-blue-500 rounded-sm" />
                        <span>0h 59min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 rounded-sm" />
                        <span>3h 53min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-2 bg-purple-500 rounded-sm" />
                        <span>0h 32min</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Personal Fit Questions */}
              <Card>
                <CardHeader>
                  <CardTitle>Personal fit questions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {personalQuestions.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <p className="font-medium">
                        {index + 1}. {item.question}
                      </p>
                      {item.answers ? (
                        <div className="space-y-2">
                          {item.answers.map((answer, ansIndex) => (
                            <div
                              key={ansIndex}
                              className={`${item.color} text-white p-3 rounded-lg flex items-center justify-between`}
                            >
                              <div className="flex items-center gap-2">
                                <ActivityIcon type={answer.toLowerCase()} />
                                <span>{answer}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div
                          className={`${item.color} text-white p-3 rounded-lg`}
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => navigate("/questionnaire")}
                  >
                    Update Answers
                  </Button>
                </CardFooter>
              </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Profile */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <div className="relative">
                      <Avatar className="w-24 h-24">
                        <AvatarImage
                          src={
                            userData?.profilePicture?.filepath
                              ? getProxiedImageUrl(
                                  userData?.profilePicture?.filepath
                                )
                              : null
                          }
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                        <AvatarFallback className="text-2xl font-bold bg-gray-200">
                          {userData?.firstName?.charAt(0) || "D"}
                        </AvatarFallback>
                      </Avatar>

                      {/* Upload overlay when uploading */}
                      {isUploading && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 items-start justify-center">
                      {/* User name */}
                      <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-bold">
                          {userData?.firstName + " " + userData?.lastName ||
                            "User Name"}
                        </h1>
                      </div>
                      {/* Settings dropdown for password users */}
                      {userData?.authProviders?.some(
                        (auth) => auth.provider === "PASSWORD"
                      ) && (
                        <div className="mt-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-gray-600 hover:text-gray-900 w-full"
                                disabled={isUploading}
                                title="Profile settings"
                              >
                                {isUploading ? (
                                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                ) : (
                                  <Settings className="w-4 h-4 mr-2" />
                                )}
                                Settings
                                <ChevronDown className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                              <DropdownMenuItem
                                onClick={() =>
                                  document
                                    .getElementById("profile-upload")
                                    .click()
                                }
                                disabled={isUploading}
                                className="cursor-pointer"
                              >
                                <Camera className="w-4 h-4 mr-2" />
                                Change profile picture
                              </DropdownMenuItem>

                              {userData?.profilePicture?.filepath && (
                                <DropdownMenuItem
                                  onClick={handleDeleteProfilePictureClick}
                                  disabled={isUploading}
                                  variant="destructive"
                                  className="cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Remove profile picture
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                onClick={handlePasswordChange}
                                className="cursor-pointer"
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Change password
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* Hidden file input */}
                          <input
                            id="profile-upload"
                            type="file"
                            onChange={handleUpload}
                            accept="image/*"
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* Subscription Plan */}
              <Card>
                <CardHeader>
                  <CardTitle>Subscription plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">Free version</p>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Upgrade to Premium
                  </Button>
                </CardContent>
              </Card>

              {/* Connected Apps */}
              <Card>
                <CardHeader>
                  <CardTitle>Connected Apps</CardTitle>
                </CardHeader>
                <CardContent>
                  {userData?.authProviders?.some(
                    (auth) => auth.provider === "STRAVA"
                  ) ? (
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="font-bold text-lg">STRAVA</div>
                      <Button variant="outline" size="sm">
                        Disconnect from Strava
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="font-bold text-lg">STRAVA</div>
                      <Button variant="outline" size="sm">
                        Connect to Strava
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Awards */}
              <Card>
                <CardHeader>
                  <CardTitle>Awards achieved by you!</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {awards.map((award, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-center p-4 bg-gray-50 rounded-lg"
                      >
                        <award.icon className={`w-8 h-8 ${award.color}`} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Privacy & Data Control */}
              <Card>
                <CardHeader>
                  <CardTitle>Privacy & Data Control</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      Allow anonymous data for research
                    </span>
                    <input type="checkbox" className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>

              {/* Delete Account */}
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleDeleteAccountClick}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <Dialog open={showDeleteModal} onOpenChange={handleCancelDelete}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-500" />
                Delete Account
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete your account? This action cannot
                be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={handleCancelDelete}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <Dialog
          open={showPasswordModal}
          onOpenChange={handleCancelPasswordChange}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-500" />
                Change Password
              </DialogTitle>
              <DialogDescription>
                Enter your current password and choose a new one.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitPasswordChange} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="oldPassword">Current Password</Label>
                <div className="relative">
                  <Input
                    id="oldPassword"
                    type={showOldPassword ? "text" : "password"}
                    value={passwordData.oldPassword}
                    onChange={(e) =>
                      handlePasswordInputChange("oldPassword", e.target.value)
                    }
                    placeholder="Enter current password"
                    required
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                  >
                    {showOldPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      handlePasswordInputChange("newPassword", e.target.value)
                    }
                    placeholder="Enter new password"
                    required
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Password must be at least 8 characters long and contain
                  uppercase, lowercase, and numeric characters.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    handlePasswordInputChange("confirmPassword", e.target.value)
                  }
                  placeholder="Confirm new password"
                  required
                />
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelPasswordChange}
                  disabled={isChangingPassword}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isChangingPassword}>
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Changing...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Change Password
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
