import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import CinemaIntro from './CinemaIntro.jsx';
import './style/Cineteca.css';
createRoot(document.getElementById('root')).render(<StrictMode><CinemaIntro /><App /></StrictMode>);
