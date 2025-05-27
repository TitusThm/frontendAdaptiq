import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import HomeLayout from "./components/layouts/HomeLayout";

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
    </Routes>
  );
}

export default App;
