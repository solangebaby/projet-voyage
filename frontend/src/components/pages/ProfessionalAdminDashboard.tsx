import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Users,
  Buildings,
  CaretRight,
  CheckCircle,
  WarningCircle,
  Storefront,
  House,
  Bell,
  Clock,
} from "@phosphor-icons/react";

import { authService } from "../../services/api";

// ---------------------------------------------------------------------------
// Ce tableau de bord ne montre plus que ce qui relève du périmètre admin :
// référentiel (villes), utilisateurs, agences, validation des voyages,
// litiges. Routes, flotte, réservations et paiements appartiennent à
// l'agence — retirés d'ici comme du menu.
// ---------------------------------------------------------------------------

interface DashboardStats {
  overview: {
    total_destinations: number;
    total_users: number;
  };
  charts: {
    new_agencies_by_month?: Array<{ month: string; count: number }>;
  };
  pending_trips_count?: number;
  total_agencies?: number;
  total_disputes?: number;
  pending_disputes?: number;
}

const ProfessionalAdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = authService.getToken();
      const response = await axios.get(
        "http://localhost:8001/api/admin/stats",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) setStats(response.data.data);
    } catch (error) {
      console.error("Erreur de chargement:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-dark text-sm font-medium">
            Chargement des données...
          </p>
        </div>
      </div>
    );
  }

  // ── StatCard ────────────────────────────────────────────────────────────
  const StatCard = ({
    icon: Icon,
    label,
    value,
    tone,
    path,
    urgent,
  }: {
    icon: any;
    label: string;
    value: string | number;
    tone: string;
    path: string;
    urgent?: boolean;
  }) => (
    <button
      onClick={() => navigate(path)}
      className="group relative bg-white rounded-2xl shadow-sm p-5 border border-neutral-100
                 hover:shadow-md hover:border-neutral-200 transition-all duration-200
                 text-left w-full"
    >
      <div className="flex items-start justify-between mb-5">
        <div
          className={`w-11 h-11 rounded-xl ${tone} flex items-center justify-center`}
        >
          <Icon size={22} weight="fill" className="text-white" />
        </div>
        {urgent && Number(value) > 0 && (
          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full uppercase tracking-wide">
            À traiter
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-dark tracking-tight">{value}</p>
      <div className="flex items-center justify-between mt-1">
        <p className="text-xs font-semibold text-neutral-400 uppercase tracking-widest">
          {label}
        </p>
        <CaretRight
          size={14}
          className="text-neutral-300 group-hover:text-neutral-500 group-hover:translate-x-0.5 transition-all"
        />
      </div>
    </button>
  );

  const quickActions = [
    {
      icon: CheckCircle,
      label: "Valider les voyages",
      path: "/admin/trip-validation",
      color:
        "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100",
      count: stats?.pending_trips_count,
    },
    {
      icon: WarningCircle,
      label: "Traiter les litiges",
      path: "/admin/disputes",
      color: "bg-red-50 text-red-600 border-red-100 hover:bg-red-100",
      count: stats?.pending_disputes,
    },
    {
      icon: Storefront,
      label: "Gérer les agences",
      path: "/admin/agencies",
      color: "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100",
    },
    {
      icon: Users,
      label: "Gérer les utilisateurs",
      path: "/admin/users",
      color:
        "bg-purple-50 text-purple-600 border-purple-100 hover:bg-purple-100",
    },
    {
      icon: Buildings,
      label: "Gérer les villes",
      path: "/admin/cities",
      color:
        "bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100",
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-dark tracking-tight">
            Vue d'ensemble
          </h2>
          <p className="text-neutral-400 text-sm font-medium mt-1 capitalize">
            {new Date().toLocaleDateString("fr-FR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-neutral-100 shadow-sm">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold hover:bg-primary hover:text-white transition-all"
          >
            <House size={16} weight="fill" />
            <span>Voir le site</span>
          </button>

          {!!stats?.pending_trips_count && stats.pending_trips_count > 0 && (
            <button
              onClick={() => navigate("/admin/trip-validation")}
              className="relative p-2.5 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 transition-colors"
              aria-label="Voyages en attente"
            >
              <Bell size={18} weight="bold" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {stats.pending_trips_count}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* StatCards — uniquement le périmètre admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Buildings}
          label="Villes référencées"
          value={stats?.overview.total_destinations ?? 0}
          tone="bg-orange-500"
          path="/admin/cities"
        />
        <StatCard
          icon={Users}
          label="Utilisateurs"
          value={stats?.overview.total_users ?? 0}
          tone="bg-purple-500"
          path="/admin/users"
        />
        <StatCard
          icon={Storefront}
          label="Agences partenaires"
          value={stats?.total_agencies ?? 0}
          tone="bg-blue-500"
          path="/admin/agencies"
        />
        <StatCard
          icon={CheckCircle}
          label="Voyages en attente"
          value={stats?.pending_trips_count ?? 0}
          tone="bg-emerald-500"
          path="/admin/trip-validation"
          urgent
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Croissance des agences, si la donnée existe */}
          {stats?.charts?.new_agencies_by_month ? (
            <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm">
              <h3 className="text-base font-bold text-dark mb-1">
                Nouvelles agences
              </h3>
              <p className="text-xs text-neutral-400 mb-5">
                Partenaires enregistrés par mois
              </p>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.charts.new_agencies_by_month}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f3f4f6"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#9ca3af" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#9ca3af" }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#4F46E5"
                      fill="#EEF2FF"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-neutral-200 p-10 text-center">
              <Storefront size={32} className="mx-auto text-neutral-300 mb-3" />
              <p className="text-sm font-semibold text-dark">
                Aucune donnée de croissance disponible
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                Le suivi des nouvelles agences apparaîtra ici
              </p>
            </div>
          )}

          {/* File d'attente de validation */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={16} weight="fill" className="text-amber-500" />
                <span className="text-sm font-bold text-dark">
                  Voyages en attente de validation
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                {stats?.pending_trips_count ?? 0}
              </span>
            </div>
            <div className="p-5">
              {!stats?.pending_trips_count ||
              stats.pending_trips_count === 0 ? (
                <p className="text-center text-neutral-400 text-xs py-6">
                  Rien à valider pour le moment
                </p>
              ) : (
                <button
                  onClick={() => navigate("/admin/trip-validation")}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-amber-50 text-amber-700 text-sm font-semibold hover:bg-amber-100 transition-colors"
                >
                  <span>
                    {stats.pending_trips_count} voyage(s) soumis par des agences
                  </span>
                  <CaretRight size={16} weight="bold" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6 h-fit">
          <h3 className="font-bold text-dark mb-5 text-sm uppercase tracking-wider">
            Actions rapides
          </h3>
          <div className="space-y-2">
            {quickActions.map((a) => (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wide transition-all border ${a.color}`}
              >
                <span className="flex items-center gap-3">
                  <a.icon size={17} weight="fill" /> {a.label}
                </span>
                {!!a.count && a.count > 0 && (
                  <span className="bg-white/70 text-[10px] px-1.5 py-0.5 rounded-full">
                    {a.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalAdminDashboard;
