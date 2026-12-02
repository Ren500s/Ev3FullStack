import React from 'react';
import ReactDOM from 'react-dom/client';
import Startup from './Startup';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/theme.css';
import './login.css';
import './registro.css';
import ErrorBoundary from './components/ErrorBoundary';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><ErrorBoundary><Startup /></ErrorBoundary></React.StrictMode>,
);
