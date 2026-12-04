export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      id="toast"
      role="status"
      className="fixed left-1/2 bottom-6 -translate-x-1/2 bg-[#23211e] text-white px-5 py-3 z-50 shadow-2xl rounded text-sm font-medium"
    >
      {message}
    </div>
  );
}