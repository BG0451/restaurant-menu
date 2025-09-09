"use client";

import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { SignInButton } from "@/components/SignInButton";
import { LogOutButton } from "@/components/LogOutButton";
import { db } from "../lib/firebase";
import { ref, get, remove } from "firebase/database";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Meal {
  id: number;
  name: string;
  price: string;
  image: string;
  description: string;
  ingredients: string[];
}

export default function HomeClientWrapper() {
  const auth = getAuth();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    const fetchMeals = async () => {
      const mealsRef = ref(db, "meals");
      const snapshot = await get(mealsRef);
      const mealsData = snapshot.val();

      const mealsList: Meal[] = mealsData
        ? Object.entries(mealsData).map(([key, value]) => {
            const data = value as Record<string, any>;
            return {
              id: Number(key),
              name: data.name as string,
              price: data.price as string,
              image: data.image as string,
              description: data.description as string,
              ingredients: data.ingredients as string[],
            };
          })
        : [];
      setMeals(mealsList);
      setLoadingMeals(false);
    };

    fetchMeals();

    return () => unsubscribe();
  }, [auth]);

  const handleDelete = async (mealId: number) => {
    if (!user) return;

    try {
      await remove(ref(db, `meals/${mealId}`));
      setMeals((current) => current.filter((meal) => meal.id !== mealId));
    } catch (error) {
      console.error("Failed to delete meal:", error);
    }
  };

  const handleCreateNew = () => {
    router.push("/newmeal");
  };

  return (
    <div className="font-sans min-h-screen p-8 pb-20">
      <div className="flex justify-end mb-4 space-x-4">
        {user && (
          <button
            onClick={handleCreateNew}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer"
          >
            Create New Meal
          </button>
        )}
        {user ? <LogOutButton /> : <SignInButton />}
      </div>

      <h1 className="text-3xl font-bold mb-8 text-center">Restaurant Menu</h1>

      {loadingMeals ? (
        <p>Loading meals...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {meals.map((meal) => (
            <div key={meal.id} className="flex flex-col items-center">
              <Link
                href={`/meals/${meal.id}`}
                className="w-full flex flex-col items-center"
              >
                <div className="relative w-48 h-48">
                  <Image
                    src={meal.image}
                    alt={meal.name}
                    fill={true}
                    style={{ objectFit: "cover" }}
                    className="rounded-md"
                    priority
                  />
                </div>
                <h2 className="mt-4 text-lg font-semibold">{meal.name}</h2>
                <p className="text-gray-600">{meal.price}</p>
              </Link>
              {user && (
                <button
                  onClick={() => handleDelete(meal.id)}
                  className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                  type="button"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
