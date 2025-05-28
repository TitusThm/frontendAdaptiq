import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import Questionnaire from "./pages/questionnaire/Questionnaire";
import Dashboard from "./pages/dashboard/Dashboard";
import HomeLayout from "./components/layouts/HomeLayout";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";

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
          path="/registration"
          element={
            <HomeLayout>
              <Registration />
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
        //    <PrivateRoute>
              <Dashboard />
       //     </PrivateRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
