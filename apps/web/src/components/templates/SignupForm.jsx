import { useActionState } from "react";
import { useAuth } from "hooks/useAuth";

// Mirrors the server rules so users see problems before submitting
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
const NAME_RULE = /^[\p{L}\s'.-]+$/u;

// AuthPage redirects once the user is authenticated
const SignupForm = () => {
  const { register, loading, clearError } = useAuth();

  const [state, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      try {
        clearError();

        const name = formData.get("name");
        const email = formData.get("email");
        const password = formData.get("password");

        if (!name || !email || !password) {
          return {
            success: false,
            message: null,
            error: "Please fill in all fields.",
          };
        }

        const fail = (message) => ({ success: false, message: null, error: message });

        if (name.trim().length < 2) {
          return fail("Name must be at least 2 characters long.");
        }
        if (!NAME_RULE.test(name.trim())) {
          return fail("Name can only contain letters, spaces, apostrophes, dots and hyphens.");
        }
        if (!PASSWORD_RULE.test(password)) {
          return fail(
            "Password needs at least 6 characters, including an uppercase letter, a lowercase letter and a number."
          );
        }

        await register(name.trim(), email, password);

        return { success: true, message: "Welcome aboard! Redirecting...", error: null };
      } catch (error) {
        return {
          success: false,
          message: null,
          error: error.message || "Registration failed. Please try again.",
        };
      }
    },
    { success: false, message: null, error: null }
  );

  return (
    <>
      {(isPending || loading) && (
        <div className="text-center text-medium-gray mb-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-main-gold border-t-transparent rounded-full animate-spin"></div>
            <p>Creating your account...</p>
          </div>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="name"
            className="block text-sm font-medium text-secondary-dark"
          >
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={50}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold transition-colors"
            placeholder="Enter your full name"
            disabled={isPending || loading}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-secondary-dark"
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold transition-colors"
            placeholder="Enter your email"
            disabled={isPending || loading}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-secondary-dark"
          >
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={6}
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold transition-colors"
            placeholder="Enter your password"
            disabled={isPending || loading}
          />
          <p className="text-xs text-light-gray mt-1">
            Password must be at least 6 characters with uppercase, lowercase,
            and number.
          </p>
        </div>

        {state.error && !isPending && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm"
          >
            {state.error}
          </div>
        )}

        {state.success && (
          <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm">
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending || loading}
          className="w-full bg-gradient-to-r from-light-gold to-dark-gold text-white px-4 py-3 rounded-md font-medium transform hover:translate-y-[-2px] transition-all duration-300 ease-in-out select-none disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isPending || loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>
    </>
  );
};

export default SignupForm;
