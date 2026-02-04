import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Sanmantec MVP</h1>

        <nav className="flex gap-6 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "text-blue-600" : "text-gray-600"
            }
          >
            홈
          </NavLink>

          <NavLink
            to="/wallet"
            className={({ isActive }) =>
              isActive ? "text-blue-600" : "text-gray-600"
            }
          >
            내 지갑
          </NavLink>

          <NavLink
            to="/vaults"
            className={({ isActive }) =>
              isActive ? "text-blue-600" : "text-gray-600"
            }
          >
            내 금고
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
