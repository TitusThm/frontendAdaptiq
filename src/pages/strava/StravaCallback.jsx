import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function StravaCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    console.log(code);

    if (code && token) {
      fetch("http://localhost:3000/strava/exchange", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ code })
      })
        .then(res => {
          if (!res.ok) throw new Error("Failed to exchange Strava code");
          return res.json();
        })
        .then(data => {
          navigate("/dashboard");
        })
        .catch(err => {
          alert("Strava connection failed: " + err.message);
          navigate("/dashboard");
        });
    } else {
      navigate("/dashboard");
    }
  }, [location, token, navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <p>Connecting to Strava...</p>
    </div>
  );
} 