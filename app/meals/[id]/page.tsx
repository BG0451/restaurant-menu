"use client";

import { useState, useEffect, use } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { db } from "../../../lib/firebase";
import { ref, get, update } from "firebase/database";
import Image from "next/image";

interface Meal {
  name: string;
  price: string;
  image: string;
  description: string;
  ingredients: string[];
}

export default function MealDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = use(props.params);
  const id = params.id;

  const [meal, setMeal] = useState<Meal | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [formState, setFormState] = useState({
    name: "",
    price: "",
    description: "",
    ingredients: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    async function fetchMeal() {
      const mealRef = ref(db, `meals/${id}`);
      const snapshot = await get(mealRef);
      const data = snapshot.val();
      if (data) {
        setMeal(data);
        setFormState({
          name: data.name,
          price: data.price,
          description: data.description,
          ingredients: data.ingredients.join(", "),
        });
        fetchAiDescription(data);
      }
      setLoading(false);
    }

    async function fetchAiDescription(mealData: Meal) {
      setAiLoading(true);
      setAiError(null);
      try {
        const response = await fetch("/api/generateDescription", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: mealData.name,
            price: mealData.price,
            ingredients: mealData.ingredients,
            description: mealData.description,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch AI description");
        }

        const data = await response.json();
        setAiDescription(data.description);
      } catch (err: any) {
        setAiError(err.message || "Error generating AI description");
      } finally {
        setAiLoading(false);
      }
    }

    fetchMeal();

    return () => unsubscribe();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormState((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSuccessMsg(null);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const mealRef = ref(db, `meals/${id}`);
      await update(mealRef, {
        name: formState.name,
        price: formState.price,
        description: formState.description,
        ingredients: formState.ingredients.split(",").map((i) => i.trim()),
      });

      setSuccessMsg("Changes saved successfully.");
    } catch (err) {
      setError("Failed to save changes.");
    }
    setSaving(false);
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!meal) {
    return <p>Meal not found</p>;
  }

  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-3xl font-bold mb-4">{meal.name}</h1>
      <div className="relative w-64 h-64 mb-6 mx-auto">
        <Image
          src={meal.image}
          alt={meal.name}
          fill={true}
          style={{ objectFit: "cover" }}
          className="rounded-md"
          priority
        />
      </div>

      {user ? (
        <>
          <input
            className="w-full p-2 border rounded mb-4"
            name="name"
            value={formState.name}
            onChange={handleChange}
          />
          <input
            className="w-full p-2 border rounded mb-4"
            name="price"
            value={formState.price}
            onChange={handleChange}
          />
          <textarea
            className="w-full p-2 border rounded mb-4"
            rows={4}
            name="description"
            value={formState.description}
            onChange={handleChange}
          />
          <textarea
            className="w-full p-2 border rounded mb-4"
            rows={2}
            name="ingredients"
            value={formState.ingredients}
            onChange={handleChange}
            placeholder="Separate ingredients with commas"
          />

          {error && <p className="text-red-600 mb-2">{error}</p>}
          {successMsg && <p className="text-green-600 mb-2">{successMsg}</p>}

          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </>
      ) : (
        <>
          <p className="text-lg font-semibold mb-2">{meal.price}</p>
          <p className="mb-4">{meal.description}</p>
          <h2 className="text-xl font-semibold mb-2">Ingredients:</h2>
          <p className="mb-4">{meal.ingredients.join(", ")}</p>

          <hr className="my-6" />

          <h2 className="text-2xl font-semibold mb-4">AI Description</h2>
          {aiLoading ? (
            <p>Generating AI description...</p>
          ) : aiError ? (
            <p className="text-red-600">{aiError}</p>
          ) : (
            <p className="italic text-white">{aiDescription}</p>
          )}
        </>
      )}
    </div>
  );
}
