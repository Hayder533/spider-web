import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import EventsPage from '../pages/EventsPage';
import CalendarPage from '../pages/CalendarPage';
import SourcesPage from '../pages/SourcesPage';
import TasksPage from '../pages/TasksPage';
import PricingPage from '../pages/PricingPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/sources" element={<SourcesPage />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
