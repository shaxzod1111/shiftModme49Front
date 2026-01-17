import { Route, Routes } from "react-router-dom";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import Dashboard from "./pages/Dashboard";
import Teacher from "./pages/Teachers";
import Group from "./pages/Groups";
import Student from "./pages/Students";
import Finance from "./components/Admin/Finance";
import Reports from "./components/Admin/Reports";
import Settings from "./components/Admin/Settings";
import GroupDetails from "./components/Admin/GroupDetails";
import DashboardDetails from "./pages/DashboardDetails";

export default function App() {
  return (
    <div>
      <Routes>
        <Route path="/api/auth/login" element={<Login />} />
        <Route path="/api/auth/register" element={<Register />} />

        <Route path="/" element={<Dashboard />}>
          <Route index element={<DashboardDetails />} />
          <Route path="/teacher" element={<Teacher />} />
          <Route path="/groups" element={<Group />} />
          <Route path="/students" element={<Student />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/groups/:groupId" element={<GroupDetails />} />
        </Route>
      </Routes>
    </div>
  );
}
