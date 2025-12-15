import { createContext, useContext, useState, ReactNode } from "react";

type ModalType = "signUp" | "signIn" | null;

interface AuthModalContextType {
  activeModal: ModalType;
  openSignUp: () => void;
  openSignIn: () => void;
  closeModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined);

export const SignUpModalProvider = ({ children }: { children: ReactNode }) => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const openSignUp = () => setActiveModal("signUp");
  const openSignIn = () => setActiveModal("signIn");
  const closeModal = () => setActiveModal(null);

  return (
    <AuthModalContext.Provider value={{ activeModal, openSignUp, openSignIn, closeModal }}>
      {children}
    </AuthModalContext.Provider>
  );
};

export const useSignUpModal = () => {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error("useSignUpModal must be used within a SignUpModalProvider");
  }
  // Backwards compatible API
  return {
    isOpen: context.activeModal === "signUp",
    openModal: context.openSignUp,
    closeModal: context.closeModal,
  };
};

export const useAuthModal = () => {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error("useAuthModal must be used within a SignUpModalProvider");
  }
  return context;
};
