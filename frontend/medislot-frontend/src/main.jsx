import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource-variable/inter/opsz.css';
import 'react-toastify/dist/ReactToastify.css';
import './styles/app.css';
import './styles/brand.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <App />
        <ToastContainer position="top-right" autoClose={3500} />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
