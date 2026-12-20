import axios from "axios";
import { getApiErrorMessage } from "@/lib/api";
import { addToast } from "@/lib/toast-store";

const billingAction = {
  label: "View billing",
  onClick: () => {
    window.location.href = "/dashboard/billing";
  },
};

export function toastError(error: unknown, fallback = "Something went wrong") {
  const planLimit = axios.isAxiosError(error) && error.response?.status === 402;

  addToast({ type: "error", title: getApiErrorMessage(error, fallback), action: planLimit ? billingAction : undefined });
}

export function toastSuccess(message: string) {
  addToast({ type: "success", title: message });
}

export function toastFailure(message: string) {
  addToast({ type: "error", title: message });
}
