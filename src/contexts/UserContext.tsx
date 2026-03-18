import { createContext, useContext, useState, ReactNode } from "react";

interface UserState {
  name: string;
  role: string;
  isDemo?: boolean;
}

interface UserContextType {
  user: UserState | null;
  setUser: (user: UserState | null) => void;
}

const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserState | null>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
