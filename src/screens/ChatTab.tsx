import { images } from "../constants";

export default function ChatTab() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Chat</h1>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-10 sm:p-16 flex flex-col items-center justify-center text-center min-h-[420px]">
        <img
          src={images.message}
          alt="No messages"
          className="w-full max-w-[260px] h-40 object-contain mb-4"
        />
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
          No Messages Yet
        </h2>
        <p className="text-base text-slate-500 mt-2 max-w-sm">
          Start a conversation with your friends and family
        </p>
      </div>
    </div>
  );
}
