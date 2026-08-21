import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './index.css'
import App from './App.tsx'
import { Provider } from "react-redux";
import { store } from "@redux/store.tsx";
import { AuthProvider } from '@/context/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <Provider store={store}>
          <AuthProvider>
              <App />
          </AuthProvider>
      </Provider>
  </StrictMode>,
)
