import InputField from "../components/InputField";
import CustomButton from "../components/CustomButton";
import { useAuthStore } from "../store";

export default function ProfileTab() {
  const { user, signOut } = useAuthStore();

  const initials = `${user?.firstName?.[0] ?? "R"}${user?.lastName?.[0] ?? "U"}`.toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My profile</h1>

      <div className="flex items-center justify-center my-6">
        {user?.imageUrl ? (
          <img
            src={user.imageUrl}
            alt={user.fullName}
            className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-sm"
          />
        ) : (
          <div className="w-28 h-28 rounded-full bg-slate-900 text-white flex items-center justify-center text-3xl font-bold border-4 border-white shadow-sm">
            {initials}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-2">
        <InputField
          label="First name"
          value={user?.firstName || "Not Found"}
          readOnly
          disabled
        />
        <InputField
          label="Last name"
          value={user?.lastName || "Not Found"}
          readOnly
          disabled
        />
        <InputField
          label="Email"
          value={user?.email || "Not Found"}
          readOnly
          disabled
        />
        <InputField
          label="Phone"
          value={user?.phone || "Not Found"}
          readOnly
          disabled
        />

        <div className="pt-4">
          <CustomButton
            title="Sign Out"
            bgVariant="danger"
            textVariant="danger"
            onClick={signOut}
          />
        </div>
      </div>
    </div>
  );
}
