import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/authentication/Login";
import Registration from "./pages/authentication/Registration";
import Questionnaire from "./pages/questionnaire/Questionnaire";
import HomeLayout from "./components/layouts/HomeLayout";
import { Toaster } from 'sonner';

function App() {
  return (
    <>
      <Toaster position="top-right" />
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
        <Route path="/questionnaire" element={<Questionnaire />} />
      </Routes>
    </>
  );
}

export default App;
