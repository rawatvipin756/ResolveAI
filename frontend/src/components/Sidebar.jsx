import { NavLink } from "react-router-dom";

function Sidebar(){
  const links=[
    { name: "Dashboard", path: "/" },
    { name: "Tickets", path: "/tickets" },
    { name: "Create Ticket", path: "/create-ticket" },
  ]
  return(
    <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 p-6">
      <h1 className="text-2xl font-bold text-white mb-10">
        Resolve<span className="text-blue-500">AI</span>
      </h1>
      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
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
    </aside>
  )
}

export default Sidebar;