import { FiLoader } from "react-icons/fi";

export function AdminLoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="mx-auto flex h-64 w-full max-w-md items-center justify-center rounded-lg border border-gray-200 bg-pure-white shadow-md">
      <div className="text-center">
        <FiLoader className="mx-auto mb-4 h-8 w-8 animate-spin text-main-gold" />
        <p className="text-medium-gray">{message}</p>
      </div>
    </div>
  );
}
