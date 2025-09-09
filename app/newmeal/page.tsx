"use client";

import { useState, useEffect } from "react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { db } from "../../lib/firebase";
import {
  ref,
  query,
  orderByKey,
  limitToLast,
  get,
  set,
} from "firebase/database";
import { useRouter } from "next/navigation";

export default function NewMealPage() {
  const auth = getAuth();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [formState, setFormState] = useState({
    name: "",
    price: "",
    image: "",
    description: "",
    ingredients: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [auth]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormState((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
  };

  const generateRandomId = () =>
    Math.floor(100000 + Math.random() * 900000).toString();

  const isIdUnique = async (id: string) => {
    const mealRef = ref(db, `meals/${id}`);
    const snapshot = await get(mealRef);
    return !snapshot.exists();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("You must be signed in to create a meal.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let newId: string;
      let unique = false;
      do {
        newId = generateRandomId();
        unique = await isIdUnique(newId);
      } while (!unique);

      const newMealRef = ref(db, `meals/${newId}`);

      await set(newMealRef, {
        name: formState.name,
        price: formState.price,
        image: formState.image,
        description: formState.description,
        ingredients: formState.ingredients.split(",").map((i) => i.trim()),
      });

      router.push("/");
    } catch {
      setError("Failed to create meal.");
    }
    setSaving(false);
  };

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Create New Meal</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          name="name"
          placeholder="Name"
          value={formState.name}
          onChange={handleChange}
          required
          className="p-3 border border-gray-300 rounded"
        />
        <input
          name="price"
          placeholder="Price"
          value={formState.price}
          onChange={handleChange}
          required
          className="p-3 border border-gray-300 rounded"
        />
        <input
          name="image"
          placeholder="Image URL"
          value={formState.image}
          onChange={handleChange}
          required
          className="p-3 border border-gray-300 rounded"
        />
        <textarea
          name="description"
          placeholder="Description"
          value={formState.description}
          onChange={handleChange}
          rows={4}
          required
          className="p-3 border border-gray-300 rounded"
        />
        <textarea
          name="ingredients"
          placeholder="Ingredients (separate by commas)"
          value={formState.ingredients}
          onChange={handleChange}
          rows={2}
          required
          className="p-3 border border-gray-300 rounded"
        />
        {error && <p className="text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700 transition"
        >
          {saving ? "Creating..." : "Create Meal"}
        </button>
      </form>
    </div>
  );
}
