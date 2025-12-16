import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomePage from './WelcomePage';
import Login from './controll/Login';
import Home from './controll/Home';
import ForgotPassword from './controll/ForgotPassword';
import Protected from './controll/Protected';
import FacultyList from './controll/FacultyList';
import AssignPage from './controll/AssignPage';
import StudentList from './controll/StudentList';
import FacRegister from './faculty/FacRegister';
import FacLogin from './faculty/FacLogin';
import RestrictAccess from './faculty/restrictAccess';
import FacDashboard from './faculty/FacDashboard';
import FacultyForm from './faculty/FacultyForm';
import FacultyEditForm from './faculty/FacultyEditForm';
import AssignedStudents from './faculty/AssignedStudents';
import FacForgotPassword from './faculty/FacForgotPassword';
import FacVerifyOtp from './faculty/FacVerifyOtp';
import FacChangePassword from './faculty/FacChangePassword';
import StudRegister from './student/StudRegister';
import StudLogin from './student/StudLogin';
import StudChangePassword from './student/StudChangePassword';
import StudForgotPassword from './student/StudForgotPassword';
import StudVerifyOtp from './student/StudVerifyOtp';
import StudentHome from './student/StudentHome';
import StudentForm from './student/StudentForm';
import AccessControl from './student/AccessControl';
import StudentViewForm from './student/StudentViewForm';
import StudentEditForm from './student/StudentEditForm';
import FacultyApplications from './faculty/FacultyApplications';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/pass" element={<ForgotPassword />} />
        <Route path="/home" element={<Protected><Home /></Protected>} />
        <Route path="/faculty-list" element={<Protected><FacultyList /></Protected>} />
        <Route path="/assign" element={<Protected><AssignPage /></Protected>} />
        <Route path="/student-list" element={<Protected><StudentList /></Protected>} />
        <Route path="/facregister" element={<FacRegister />} />
        <Route path="/faclogin" element={<FacLogin />} />
        <Route path="/fac-forgot-password" element={<FacForgotPassword />} />
        <Route path="/fac-verify-otp" element={<FacVerifyOtp />} />
        <Route path="/fac-change-password" element={<FacChangePassword />} />
        <Route path="/dashboard" element={<RestrictAccess><FacDashboard /></RestrictAccess>} />
        <Route path="/faculty-form" element={<RestrictAccess><FacultyForm /></RestrictAccess>} />
        <Route path="/edit-form" element={<RestrictAccess><FacultyEditForm /></RestrictAccess>} />
        <Route path="/assigned" element={<RestrictAccess><AssignedStudents /></RestrictAccess>} />
        <Route path="/faculty-applications" element={<RestrictAccess><FacultyApplications /></RestrictAccess>} />
        <Route path="/studregister" element={<StudRegister />} />
        <Route path="/studlogin" element={<StudLogin />} />
        <Route path="/stud-forgot-password" element={<StudForgotPassword />} />
        <Route path="/stud-verify-otp" element={<StudVerifyOtp />} />
        <Route path="/stud-change-password" element={<StudChangePassword />} />
        <Route path="/studenthome" element={<AccessControl><StudentHome /></AccessControl>} />
        <Route path="/student-form" element={<AccessControl><StudentForm /></AccessControl>} />
        <Route path="/download-app" element={<AccessControl><StudentViewForm /></AccessControl>} />
        <Route path="/application" element={<AccessControl><StudentEditForm /></AccessControl>} />
      </Routes>
    </Router>
  );
}

export default App;