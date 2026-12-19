import { useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "store/hooks";
import {
  initializeAuth,
  selectAuthInitialized,
  selectAuthLoading,
} from "store/slices/authSlice";
import Layout from "layouts/Layout";
import HomePage from "pages/HomePage";
import PropertiesPage from "pages/PropertiesPage";
import LocationsPage from "pages/LocationsPage";
import ContactPage from "pages/ContactPage";
import AuthPage from "pages/AuthPage";
import Loader from "components/modules/Loader";

// Admin code is only downloaded by staff who open /admin
const AdminPanel = lazy(() => import("pages/AdminPanel"));

const AdminRoute = () => {
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isLoading = useAppSelector(selectAuthLoading);
  if (!isInitialized || isLoading) return <Loader />;
  return (
    <Suspense fallback={<Loader />}>
      <AdminPanel />
    </Suspense>
  );
};

const App = () => {
  const dispatch = useAppDispatch();
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isLoading = useAppSelector(selectAuthLoading);

  useEffect(() => {
    if (!isInitialized) {
      dispatch(initializeAuth());
    }
  }, [dispatch, isInitialized]);

  if (!isInitialized && isLoading) {
    return <Loader />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="admin/*" element={<AdminRoute />} />

        <Route
          path="/*"
          element={
            <Layout>
              <Routes>
                <Route index element={<HomePage />} />
                <Route path="properties" element={<PropertiesPage />} />
                <Route path="locations" element={<LocationsPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="auth/:type" element={<AuthPage />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
