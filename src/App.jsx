import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import HomeLayout from "./components/layouts/HomeLayout";
import MainLayout from "./components/layouts/MainLayout";

function App() {
  return (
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
          <MainLayout>
            <Login />
          </MainLayout>
        }
      />
      <Route
        path="/registration"
        element={
          <MainLayout>
            <Registration />
          </MainLayout>
        }
      />
    </Routes>
  );
}

export default App;
