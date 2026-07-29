import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Users,
  SignOut,
  ChartLine,
  Buildings,
  CaretRight,
  UserCircle,
  CheckCircle,
  WarningCircle,
  Storefront,
  List,
  X,
  Bell,
} from "@phosphor-icons/react";
import { authService } from "../../services/api";

// ---------------------------------------------------------------------------
// Menu — "Flotte de bus", "Réservations" et "Paiements" retirés : ces
// domaines appartiennent à l'agence, pas à l'admin de la plateforme.
// L'admin supervise (villes/tarifs de référence, agences, litiges,
// validation des voyages, utilisateurs) — il ne gère plus d'inventaire
// propre à une agence.
// ---------------------------------------------------------------------------
interface MenuItem {
  icon: React.ComponentType<any>;
  label: string;
  path: string;
}
interface MenuSection {
  section: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    section: "Aperçu",
    items: [
      { icon: ChartLine, label: "Tableau de bord", path: "/admin-dashboard" },
    ],
  },
  {
    section: "Référentiel",
    items: [{ icon: Buildings, label: "Villes", path: "/admin/cities" }],
  },
  {
    section: "Opérations",
    items: [{ icon: Users, label: "Utilisateurs", path: "/admin/users" }],
  },
  {
    section: "Marketplace",
    items: [
      { icon: Storefront, label: "Agences", path: "/admin/agencies" },
      {
        icon: CheckCircle,
        label: "Validation Voyages",
        path: "/admin/trip-validation",
      },
      { icon: WarningCircle, label: "Litiges", path: "/admin/disputes" },
    ],
  },
];

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const token = authService.getToken();
        const res = await axios.get("http://localhost:8001/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success)
          setPendingCount(res.data.data?.pending_trips_count ?? 0);
      } catch {
        /* silencieux */
      }
    };
    fetchPending();
  }, [location.pathname]);

  const handleLogout = () => {
    authService.logout();
    toast.success("Déconnexion réussie");
    navigate("/login");
  };

  const user = authService.getUser();
  const currentItem = menuSections
    .flatMap((s) => s.items)
    .find((i) => i.path === location.pathname);
  const currentLabel = currentItem?.label ?? "Administration";
  const currentSection = menuSections.find((s) =>
    s.items.some((i) => i.path === location.pathname),
  )?.section;

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => {
    const expanded = sidebarOpen || mobile;
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Logo */}
        <div className="h-16 px-5 border-b border-white/[0.06] flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-md"
          >
            {expanded ? (
              <span className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold text-primary tracking-tight">
                  KCTRIP
                </span>
                <span className="text-lg font-bold text-white/90 tracking-tight">
                  Admin
                </span>
              </span>
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary mx-auto">
                K
              </span>
            )}
          </button>
          {mobile && (
            <button
              onClick={() => setMobileSidebar(false)}
              className="text-white/40 hover:text-white transition-colors p-1 -mr-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              aria-label="Fermer le menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Profil */}
        {expanded && (
          <div className="px-4 pt-4 flex-shrink-0">
            <div className="flex items-center gap-3 bg-white/[0.04] p-3 rounded-xl border border-white/[0.06]">
              <div className="relative flex-shrink-0">
                <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                  <UserCircle size={22} weight="fill" className="text-white" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-dark" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-white truncate leading-tight">
                  {user?.name || "Admin"}
                </p>
                <p className="text-[11px] text-neutral-500 font-medium truncate">
                  Administrateur
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-none px-3 pt-5 space-y-5">
          {menuSections.map((section) => (
            <div key={section.section}>
              {expanded && (
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.12em] mb-2 px-3">
                  {section.section}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  const badge =
                    item.path === "/admin/trip-validation"
                      ? pendingCount
                      : undefined;
                  return (
                    <li key={item.path} className="relative">
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" />
                      )}
                      <button
                        onClick={() => {
                          navigate(item.path);
                          if (mobile) setMobileSidebar(false);
                        }}
                        title={!expanded ? item.label : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                          isActive
                            ? "bg-primary/15 text-white"
                            : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"
                        } ${!expanded ? "justify-center" : ""}`}
                      >
                        <item.icon
                          size={19}
                          weight={isActive ? "fill" : "regular"}
                          className={isActive ? "text-primary" : ""}
                        />
                        {expanded && (
                          <span
                            className={`flex-1 text-left ${isActive ? "font-semibold" : "font-medium"}`}
                          >
                            {item.label}
                          </span>
                        )}
                        {expanded && Number(badge) > 0 && (
                          <span className="bg-secondary text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full">
                            {badge}
                          </span>
                        )}
                        {!expanded && Number(badge) > 0 && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-secondary ring-2 ring-dark" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Déconnexion */}
        <div className="p-3 border-t border-white/[0.06] flex-shrink-0">
          <button
            onClick={handleLogout}
            title={!expanded ? "Déconnexion" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-neutral-400 hover:bg-red-500/10 hover:text-red-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60 ${!expanded ? "justify-center" : ""}`}
          >
            <SignOut size={19} />
            {expanded && (
              <span className="font-semibold text-sm">Déconnexion</span>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-neutral-50 font-poppins">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 bg-dark text-white transition-[width] duration-300 relative ${
          sidebarOpen ? "w-64" : "w-[76px]"
        }`}
      >
        <SidebarContent />
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-[26px] w-6 h-6 bg-dark border border-white/10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:border-white/20 transition-colors z-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          aria-label={sidebarOpen ? "Réduire le menu" : "Étendre le menu"}
        >
          <CaretRight
            size={12}
            weight="bold"
            className={`transition-transform duration-300 ${sidebarOpen ? "rotate-180" : ""}`}
          />
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebar && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-[fadeIn_150ms_ease-out]"
            onClick={() => setMobileSidebar(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-dark shadow-2xl animate-[slideIn_200ms_ease-out]">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Zone de contenu */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center px-4 md:px-7 gap-4 flex-shrink-0 z-40">
          <button
            onClick={() => setMobileSidebar(true)}
            className="md:hidden p-2 -ml-2 rounded-lg hover:bg-neutral-100 text-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            aria-label="Ouvrir le menu"
          >
            <List size={22} />
          </button>

          <div className="flex-1 min-w-0">
            {currentSection && (
              <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wide leading-none mb-1">
                {currentSection}
              </p>
            )}
            <h1 className="font-bold text-dark text-[15px] truncate leading-tight">
              {currentLabel}
            </h1>
          </div>

          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            <button
              className="relative p-2 rounded-lg text-neutral-400 hover:text-dark hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              aria-label="Notifications"
            >
              <Bell size={19} />
              {pendingCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary ring-2 ring-white" />
              )}
            </button>

            <div className="w-px h-6 bg-neutral-200 hidden sm:block" />

            <button
              onClick={() => navigate("/")}
              className="hidden sm:inline-flex text-xs font-bold text-primary bg-primary/5 px-3.5 py-2 rounded-lg border border-primary/10 hover:bg-primary hover:text-white transition-all duration-150"
            >
              Voir le site
            </button>

            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ring-2 ring-primary/10">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-neutral-50 custom-scrollbar">
          <div className="p-4 md:p-7">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
