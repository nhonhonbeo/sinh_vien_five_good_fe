import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import RoleSelectionPage from './pages/RoleSelectionPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Cổng vào chọn vai trò */}
        <Route path="/" element={<RoleSelectionPage />} />
        
        {/* Phân luồng chức năng sinh viên */}
        <Route path="/student-dashboard" element={<StudentDashboardPage />} />
        
        {/* Phân luồng chức năng cán bộ */}
        <Route path="/officer-dashboard" element={<OfficerDashboardPage />} />
      </Routes>
    </Router>
  );
}

export default App;