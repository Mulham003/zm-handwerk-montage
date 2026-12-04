import { createContext, useContext } from "react";

const AdminEditContext = createContext(false);

export function AdminEditProvider({ children, value = true }) {
  return (
    <AdminEditContext.Provider value={value}>
      {children}
    </AdminEditContext.Provider>
  );
}

export function useAdminEdit() {
  return useContext(AdminEditContext);
}