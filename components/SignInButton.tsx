import Link from "next/link";

export function SignInButton() {
  return (
    <Link href="/signin">
      <button
        type="button"
        className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition cursor-pointer"
      >
        Sign In
      </button>
    </Link>
  );
}
