import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { agencyService } from "../../services/api";

import AgencyStatsTab from "../agency/AgencyStatsTab";
import AgencyTripsTab from "../agency/AgencyTripsTab";
import AgencyPassengersTab from "../agency/AgencyPassengersTab";
import AgencyPromotionsTab from "../agency/AgencyPromotionsTab";
import AgencyProfileTab from "../agency/AgencyProfileTab";
import BusFleetManagement from "../agency/BusFleetManagement";
import ReservationManagement from "../agency/ReservationManagement";
import TarifManagement from "../agency/TarifManagement";
import PaymentManagement from "../agency/PaymentManagement";
import {
  ChartBar,
  Bus,
  Users,
  CurrencyDollar,
  Gear,
  SignOut,
  CaretRight,
  Ticket,
  Calendar,
  Tag,
  CreditCard,
  List,
  X,
  UserCircle,
} from "@phosphor-icons/react";

interface TabDef {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}
interface TabSection {
  section: string;
  items: TabDef[];
}

export default function AgencyDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [agencyName, setAgencyName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const TAB_SECTIONS: TabSection[] = [
    {
      section: t("agency.dashboard.section_overview", "Aperçu"),
      items: [
        {
          id: "overview",
          label: t("agency.dashboard.overview"),
          icon: ChartBar,
        },
      ],
    },
    {
      section: t("agency.dashboard.section_operations", "Opérations"),
      items: [
        { id: "trips", label: t("agency.dashboard.trips"), icon: Ticket },
        {
          id: "passengers",
          label: t("agency.dashboard.passengers"),
          icon: Users,
        },
        {
          id: "reservation",
          label: t("agency.dashboard.reservation"),
          icon: Ticket,
        },
        { id: "bus", label: t("agency.dashboard.bus"), icon: Bus },
      ],
    },
    {
      section: t("agency.dashboard.section_commercial", "Commercial"),
      items: [
        {
          id: "commercial",
          label: t("agency.dashboard.commercial"),
          icon: CurrencyDollar,
        },
        { id: "tarif", label: t("agency.dashboard.tarif"), icon: Tag },
        {
          id: "payement",
          label: t("agency.dashboard.payement"),
          icon: CreditCard,
        },
      ],
    },
    {
      section: t("agency.dashboard.section_account", "Compte"),
      items: [
        { id: "profile", label: t("agency.dashboard.profile"), icon: Gear },
      ],
    },
  ];

  const allTabs = TAB_SECTIONS.flatMap((s) => s.items);

  useEffect(() => {
    agencyService
      .getStats()
      .then((d: any) => {
        const data = d?.data || d;
        if (data?.agency?.agency_name) setAgencyName(data.agency.agency_name);
        else if (data?.agency_name) setAgencyName(data.agency_name);
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const renderTab = () => {
    switch (activeTab) {
      case "overview":
        return <AgencyStatsTab onNavigate={setActiveTab} />;
      case "trips":
        return <AgencyTripsTab />;
      case "passengers":
        return <AgencyPassengersTab />;
      case "commercial":
        return <AgencyPromotionsTab />;
      case "bus":
        return <BusFleetManagement />;
      case "reservation":
        return <ReservationManagement />;
      case "tarif":
        return <TarifManagement />;
      case "payement":
        return <PaymentManagement />;
      case "profile":
        return <AgencyProfileTab />;
      default:
        return <AgencyStatsTab onNavigate={setActiveTab} />;
    }
  };

  const activeMeta = allTabs.find((tab) => tab.id === activeTab);
  const activeSection = TAB_SECTIONS.find((s) =>
    s.items.some((i) => i.id === activeTab),
  )?.section;
  const ActiveIcon = activeMeta?.icon;

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => {
    const expanded = sidebarOpen || mobile;
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* En-tête agence */}
        <div className="h-16 px-4 border-b border-white/[0.06] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0">
              {agencyName?.charAt(0)?.toUpperCase() || "A"}
            </div>
            {expanded && (
              <div className="min-w-0">
                <p className="font-bold text-sm text-white truncate leading-tight">
                  {agencyName || "—"}
                </p>
                <p className="text-[11px] text-neutral-400 truncate">
                  {t("agency.dashboard.title")}
                </p>
              </div>
            )}
          </div>
          {mobile && (
            <button
              onClick={() => setMobileSidebar(false)}
              className="text-white/40 hover:text-white transition-colors p-1 rounded-md flex-shrink-0"
              aria-label="Fermer le menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation par sections */}
        <nav className="flex-1 overflow-y-auto scrollbar-none px-3 pt-5 space-y-5">
          {TAB_SECTIONS.map((section) => (
            <div key={section.section}>
              {expanded && (
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.12em] mb-2 px-3">
                  {section.section}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <li key={tab.id} className="relative">
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" />
                      )}
                      <button
                        onClick={() => {
                          setActiveTab(tab.id);
                          if (mobile) setMobileSidebar(false);
                        }}
                        title={!expanded ? tab.label : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                          isActive
                            ? "bg-primary/15 text-white"
                            : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"
                        } ${!expanded ? "justify-center" : ""}`}
                      >
                        <Icon
                          size={19}
                          weight={isActive ? "fill" : "regular"}
                          className={isActive ? "text-primary" : ""}
                        />
                        {expanded && (
                          <span
                            className={`flex-1 text-left ${isActive ? "font-semibold" : "font-medium"}`}
                          >
                            {tab.label}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bas de sidebar */}
        <div className="p-3 border-t border-white/[0.06] flex-shrink-0 space-y-1">
          <button
            onClick={() => setSidebarOpen((s) => !s)}
            className={`hidden md:flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-neutral-400 hover:bg-white/[0.06] hover:text-white text-sm transition-colors ${!expanded ? "justify-center" : ""}`}
          >
            <CaretRight
              size={18}
              className={`transition-transform duration-300 ${sidebarOpen ? "rotate-180" : ""}`}
            />
            {expanded && (
              <span className="font-medium">{t("common.close")}</span>
            )}
          </button>
          <button
            onClick={handleLogout}
            title={!expanded ? "Déconnexion" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-danger hover:bg-danger/10 text-sm transition-colors ${!expanded ? "justify-center" : ""}`}
          >
            <SignOut size={18} />
            {expanded && (
              <span className="font-medium">{t("common.logout")}</span>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-neutral-100 overflow-hidden">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 bg-dark text-white transition-[width] duration-300 ${
          sidebarOpen ? "w-64" : "w-[76px]"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Drawer Mobile */}
      {mobileSidebar && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileSidebar(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-dark shadow-2xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white shadow-sm px-4 md:px-6 py-3.5 flex items-center justify-between sticky top-0 z-10 flex-shrink-0 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebar(true)}
              className="md:hidden p-2 -ml-1 rounded-lg hover:bg-neutral-100 text-dark flex-shrink-0"
              aria-label="Ouvrir le menu"
            >
              <List size={22} />
            </button>
            <div className="min-w-0">
              {activeSection && (
                <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wide leading-none mb-1">
                  {activeSection}
                </p>
              )}
              <h1 className="text-lg font-bold text-neutral-900 flex items-center gap-2 truncate">
                {ActiveIcon && (
                  <ActiveIcon
                    size={20}
                    weight="duotone"
                    className="text-primary flex-shrink-0"
                  />
                )}
                <span className="truncate">{activeMeta?.label}</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="hidden sm:flex items-center gap-1.5 bg-success/10 text-success px-3 py-1.5 rounded-full text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              {t("agency.dashboard.online")}
            </span>
            <span className="hidden lg:block text-sm text-neutral-500 capitalize">
              {new Date().toLocaleDateString("fr-FR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </span>
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <UserCircle size={22} weight="fill" className="text-white" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <div className="p-4 md:p-6">{renderTab()}</div>
        </div>
      </main>
    </div>
  );
}
