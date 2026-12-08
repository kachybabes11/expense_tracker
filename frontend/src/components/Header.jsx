import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiChevronDown, FiLogOut } from "react-icons/fi";
import { LOGOUT } from "../graphql/mutations/user.mutation";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { useState } from "react";

const Header = ({ user }) => {
  const [logout, { loading }] = useMutation(LOGOUT);
  const client = useApolloClient();
  const navigate = useNavigate();
  const [profilePictureFailed, setProfilePictureFailed] = useState(false);
  const displayName = user.name || user.username;
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      await client.resetStore();
      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <header className="relative z-30 border-b border-white/[0.06] bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-300 text-lg font-black text-slate-950 shadow-lg shadow-emerald-400/10">
            E
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            Expense<span className="text-emerald-300">GQL</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300 sm:inline-flex">
            Personal workspace
          </span>
          <details className="relative">
            <summary
              aria-label={`${displayName} account menu`}
              className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-3 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full border border-emerald-200/20 bg-emerald-300/10 text-sm font-semibold text-emerald-100">
                {user.profilePicture && !profilePictureFailed ? (
                  <img
                    src={user.profilePicture}
                    alt=""
                    onError={() => setProfilePictureFailed(true)}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  initial
                )}
              </span>
              <span className="max-w-32 truncate">{displayName}</span>
              <FiChevronDown aria-hidden="true" className="text-slate-400" />
            </summary>
            <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-slate-900 p-1.5 shadow-xl shadow-black/30">
              <div className="border-b border-white/[0.08] px-3 py-2">
                <p className="truncate text-sm font-medium text-white">
                  {displayName}
                </p>
                <p className="truncate text-xs text-slate-400">
                  @{user.username}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 disabled:cursor-wait disabled:opacity-60"
              >
                <FiLogOut aria-hidden="true" />
                {loading ? "Logging out..." : "Log out"}
              </button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
};
export default Header;
