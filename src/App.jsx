import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import Questionnaire from "./pages/questionnaire/Questionnaire";
import Dashboard from "./pages/dashboard/Dashboard";
import HomeLayout from "./components/layouts/HomeLayout";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";
import RegistrationDetails from "./pages/authentication/RegistrationDetails";
import MainLayout from "./components/layouts/MainLayout";
import Calender from "./pages/calender/calender";

function App() {
  return (
    <AuthProvider>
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
          path="/questionnaire"
          element={
            <PrivateRoute>
              <Questionnaire />
            </PrivateRoute>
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
          path="/calender"
          element={
            <PrivateRoute>
              <MainLayout>
                <Calender />
              </MainLayout>
            </PrivateRoute>
          }
        />
  
      </Routes>
    </AuthProvider>
  );
}

export default App;
