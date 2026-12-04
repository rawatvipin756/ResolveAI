
import { useState } from "react";
import { NavLink } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { name: "Dashboard", path: "/" },
    { name: "Tickets", path: "/tickets" },
    { name: "Create Ticket", path: "/create-ticket" },
  ];

  const navLinks = (
    <nav className="space-y-2">
      {links.map((link) => (
        <NavLink
          key={link.path}
          to={link.path}
          onClick={() => setIsOpen(false)}
          className={({ isActive }) =>
            `block px-4 py-3 rounded-lg transition ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          {link.name}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile Navbar */}
      <header className="md:hidden flex items-center justify-between bg-slate-900 border-b border-slate-800 px-5 py-4 sticky top-0 z-40">
        <h1 className="text-2xl font-bold text-white">
          Resolve<span className="text-blue-500">AI</span>
        </h1>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white text-2xl p-1"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </header>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 z-40"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`md:hidden fixed top-0 left-0 z-50 w-72 h-screen bg-slate-900 border-r border-slate-800 p-6 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <h1 className="text-2xl font-bold text-white mb-10">
          Resolve<span className="text-blue-500">AI</span>
        </h1>

        {navLinks}
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 min-h-screen bg-slate-900 border-r border-slate-800 p-6">
        <h1 className="text-2xl font-bold text-white mb-10">
          Resolve<span className="text-blue-500">AI</span>
        </h1>

        {navLinks}
      </aside>
    </>
  );
}

export default Sidebar;
