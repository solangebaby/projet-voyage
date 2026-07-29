import toast from "react-hot-toast";
import axios, { AxiosError } from "axios";

type BackendError = {
  message?: string;
  success?: boolean;
  code?: string;
  errors?: Record<string, string[]>;
};

export const handleApiError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<BackendError>;
    const status = axiosError.response?.status;
    const data = axiosError.response?.data;

    // 1. On prend le message du backend en priorité
    const backendMessage = data?.message || axiosError.message;

    // 2. Gestion par code d'erreur
    switch (status) {
      case 401:
        toast.error("Session expirée. Veuillez vous reconnecter.");
        // localStorage.removeItem('token'); // décommente si tu veux déco auto
        // window.location.href = '/login';
        break;

      case 403:
        // Ici on aura ton "Accès refusé. Vous devez être rattaché à une agence..."
        toast.error(
          backendMessage || "Accès refusé. Vous n'avez pas les permissions.",
        );
        break;

      case 404:
        toast.error(backendMessage || "Ressource introuvable.");
        break;

      case 422: // Erreurs de validation Laravel
        const firstError = data?.errors
          ? Object.values(data.errors)[0][0]
          : backendMessage;
        toast.error(firstError || "Données invalides.");
        break;

      case 500:
        toast.error("Erreur serveur. Veuillez réessayer plus tard.");
        break;

      default:
        toast.error(backendMessage || "Une erreur inattendue est survenue.");
    }
  } else {
    // Erreur JS classique
    toast.error("Erreur réseau. Vérifiez votre connexion.");
  }

  // On relance l'erreur si tu veux la logger ailleurs
  console.log("erreur", error);
};
