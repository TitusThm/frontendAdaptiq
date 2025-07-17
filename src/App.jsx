import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import Questionnaire from "./pages/questionnaire/Questionnaire";
import Dashboard from "./pages/dashboard/Dashboard";
import HomeLayout from "./components/layouts/HomeLayout";
import Analytics from "./pages/analytics/Analytics";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";
import RegistrationDetails from "./pages/authentication/RegistrationDetails";
import MainLayout from "./components/layouts/MainLayout";
import Profile from "./pages/profile/Profile";
import { UserProvider } from "./contexts/UserContext";
import Calender from "./pages/calender/Calender";
import Premium from "./pages/premium/Premium";
import PremiumSuccess from "./pages/premium/Success";
import PremiumCancel from "./pages/premium/Cancel";
import StravaCallback from "./pages/strava/StravaCallback";
import ResetPassword from "./pages/authentication/ResetPassword";
import CorporateInfo from "./pages/coporateInfo/CorporateInfo";
import LegalPrivacy from "./pages/legal/LegalPrivacy";
import Contact from "./pages/contact/Contact";

function App() {
  return (
    <AuthProvider>
      <>
        <Routes>
          <Route
            path="/"
            element={
              <HomeLayout>
                <Home />
              </HomeLayout>
            }
          />
          <Route
            path="/login"
            element={
              <HomeLayout>
                <Login />
              </HomeLayout>
            }
          />
          <Route
            path="/signup"
            element={
              <HomeLayout>
                <Registration />
              </HomeLayout>
            }
          />
          <Route
            path="/signup/details"
            element={
              <HomeLayout>
                <RegistrationDetails />
              </HomeLayout>
            }
          />
          <Route
            path="/corporate-info"
            element={
              <HomeLayout>
                <CorporateInfo />
              </HomeLayout>
            }
          />
          <Route
            path="/legal-privacy"
            element={
              <HomeLayout>
                <LegalPrivacy />
              </HomeLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <HomeLayout>
                <Contact />
              </HomeLayout>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/premium"
            element={
              <MainLayout>
                <Premium />
              </MainLayout>
            }
          />
          <Route
            path="/premium/success"
            element={
              <PrivateRoute>
                <PremiumSuccess />
              </PrivateRoute>
            }
          />
          <Route
            path="/premium/cancel"
            element={
              <PrivateRoute>
                <PremiumCancel />
              </PrivateRoute>
            }
          />
          {/* Redirect from Stripe success URL to our premium success page */}
          <Route
            path="/success"
            element={<Navigate to="/premium/success" replace />}
          />
          {/* Redirect from Stripe cancel URL to our premium cancel page */}
          <Route
            path="/cancel"
            element={<Navigate to="/premium/cancel" replace />}
          />
          <Route
            path="/calender"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Calender />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Analytics />
                </MainLayout>
              </PrivateRoute>
            }
          />
          <Route path="/strava/callback" element={<StravaCallback />} />
          <Route
            path="/reset-password/:token"
            element={
              <HomeLayout>
                <ResetPassword />
              </HomeLayout>
            }
          />
        </Routes>
        <UserProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <HomeLayout>
                  <Login />
                </HomeLayout>
              }
            />
            <Route
              path="/signup"
              element={
                <HomeLayout>
                  <Registration />
                </HomeLayout>
              }
            />
            <Route
              path="/signup/details"
              element={
                <HomeLayout>
                  <RegistrationDetails />
                </HomeLayout>
              }
            />
            <Route
              path="/questionnaire"
              element={
                <PrivateRoute>
                  <Questionnaire />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <MainLayout>
                    <Profile />
                  </MainLayout>
                </PrivateRoute>
              }
            />
          </Routes>
        </UserProvider>
      </>
    </AuthProvider>
  );
}

export default App;
