import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './contexts/CartContext';
import './index.css'; // keep your styles import

import './pocket.css';
if(import.meta.env.PROD && 'serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))
}
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 window.potionInstall=e
 window.dispatchEvent(new Event('potion-ready'))
})
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
