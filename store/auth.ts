import { loadDefaultAddressFromStorage } from "@/lib/addresses";
import { getCurrentUser, getUserAddresses } from "@/lib/appwrite";
import { User } from "@/type";
import { create } from "zustand";

type AuthStore = {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;

  user: User | null;
  setUser: (value: User | null) => void;

  isLoading: boolean;
  setIsLoading: (value: boolean) => void;

  fetchUser: () => Promise<void>;
};

const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),

  user: null,
  setUser: (value) => set({ user: value }),

  isLoading: true,
  setIsLoading: (value) => set({ isLoading: value }),

  fetchUser: async () => {
    try {
      const user = await getCurrentUser();
      const userAddresses = await getUserAddresses(user.$id);
      const defaultAddress = await loadDefaultAddressFromStorage();

      if (user)
        set({
          isAuthenticated: true,
          user: {
            ...user,
            addresses: userAddresses,
            defaultAddress: userAddresses.length > 0 ? defaultAddress : null,
          },
        });
      else set({ isAuthenticated: false, user: null });
    } catch (error) {
      console.error(`Error fetching user: ${error}`);
      set({ isAuthenticated: false, user: null });
    } finally {
      set({ isLoading: false });
    }
  },
}));

export default useAuthStore;
