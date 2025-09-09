"use client";

import { getAuth, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export function LogOutButton() {
  const auth = getAuth();
  const router = useRouter();

  const handleLogOut = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <button
      onClick={handleLogOut}
      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
      type="button"
    >
      Log Out
    </button>
  );
}
