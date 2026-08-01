import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Bootstrap 5 provides the grid system + base utility classes.
// Our own stylesheets are imported AFTER Bootstrap so they win the cascade
// and Bootstrap's defaults (blue links, system font, etc.) are overridden.
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import './styles/buttons.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
