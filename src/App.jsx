
import React, { useState } from "react";
import "./App.css";

import LoginComponent from "./component/loginComponent.jsx";
import RegisterComponent from "./component/registerComponent.jsx";
import DashboardComponent from "./component/dashboardComponent.jsx";

import AddmedicineComponent from "./component/AddMedicineComponent.jsx";
import MedicineListComponent from "./component/MedicineListComponent.jsx";
import EditmedicineComponent from "./component/EditMedicineComponent.jsx";
import Sidebar from "./component/slidebar.jsx";

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState(
    localStorage.getItem("user") ? "dashboard" : "login"
  );

  const [medicineId, setMedicineId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    localStorage.setItem("user", JSON.stringify(loggedUser));
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setPage("login");
  };

  const handleEdit = (id) => {
    setMedicineId(id);
    setPage("edit");
  };

  const handleUpdated = () => {
    setRefresh((prev) => prev + 1);
    setPage("list");
  };

  const handleAdded = () => {
    setRefresh((prev) => prev + 1);
    setPage("list");
  };

  if (!user) {
    return (
      <div className="auth-wrapper">
        {page === "register" ? (
          <RegisterComponent
            onLogin={() => setPage("login")}
            onRegister={() => setPage("login")}
          />
        ) : (
          <LoginComponent
            onLogin={handleLogin}
            onRegister={() => setPage("register")}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        page={page}
        setPage={setPage}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <div className="topbar">
          <div>
            <h2>MEDICARE</h2>
            <p>Smart Medicine Reminder</p>
          </div>

          <div className="profile-info">
            <div className="avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <span>{user.name || "User"}</span>
          </div>
        </div>

        {page === "dashboard" && (
          <DashboardComponent
            key={refresh}
            user={user}
            setPage={setPage}
          />
        )}

        {page === "add" && (
          <AddmedicineComponent onAdded={handleAdded} />
        )}

        {page === "list" && (
          <MedicineListComponent
  key={refresh}
  onEdit={handleEdit}
  filterType={localStorage.getItem("medicineFilter") || "all"}
/>
        )}

        {page === "edit" && (
          <EditmedicineComponent
            medicineId={medicineId}
            onUpdated={handleUpdated}
            onCancel={() => setPage("list")}
          />
        )}
      </main>
    </div>
  );
}

export default App;
