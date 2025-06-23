import React, { createContext, useState, useEffect, useContext } from "react";
import { getUser } from "../api/user/user";
import { toast } from "sonner";

const UserContext = createContext();

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const userData = await getUser();
        setUser(userData);
      } catch (err) {
        console.error("Failed to load user:", err);
        setError(err.message);
        toast.error("Failed to load user data");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const updateUser = (newUserData) => {
    setUser((prevUser) => ({
      ...prevUser,
      ...newUserData,
    }));
  };

  return (
    <UserContext.Provider value={{ user, loading, error, updateUser }}>
      {children}
    </UserContext.Provider>
  );
}
