import { create } from "zustand";
import { persist } from "zustand/middleware";

type Step = "service" | "datetime" | "customer" | "confirmation";

interface BookingData {
  serviceId?: string; // UUID
  date?: string;
  time?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  bookingCode?: string;
}

interface BookingStore {
  isOpen: boolean;
  step: Step;
  bookingData: BookingData;

  // Actions
  openModal: (serviceId?: string) => void;
  closeModal: () => void;
  setStep: (step: Step) => void;
  updateBookingData: (data: Partial<BookingData>) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      isOpen: false,
      step: "service",
      bookingData: {},

      openModal: (serviceId) => {
        // If a serviceId is provided, we set it and skip to datetime step
        if (serviceId) {
          set((state) => ({
            isOpen: true,
            // If selecting a DIFFERENT service, reset relevant data
            bookingData:
              state.bookingData.serviceId !== serviceId
                ? {
                    ...state.bookingData,
                    serviceId,
                    date: undefined,
                    time: undefined,
                  }
                : { ...state.bookingData, serviceId },
            step: "datetime",
          }));
        } else {
          // General open, just open where we left off or default
          set({ isOpen: true });
        }
      },

      closeModal: () => set({ isOpen: false }),

      setStep: (step) => set({ step }),

      updateBookingData: (data) =>
        set((state) => ({
          bookingData: { ...state.bookingData, ...data },
        })),

      reset: () =>
        set({
          isOpen: false,
          step: "service",
          bookingData: {},
        }),
    }),
    {
      name: "booking-store",
      partialize: (state) => ({
        bookingData: state.bookingData,
        step: state.step,
      }), // Only persist data and step, not isOpen
    },
  ),
);
