/* =========================================
   KUI - Main Library Entry Point
   ========================================= */

// Core Styles - Import as side effect for CSS bundling
import './styles/index.css';


// Component Exports - Import first, then re-export
import { Button } from './components/Button';
export { Button };
export type { ButtonProps } from './components/Button';

// Version
export const VERSION: string = __KUI_VERSION__;

// Default export for vite-plugin-dts insertTypesEntry
const Kui = {
  Button,
  VERSION,
};

export default Kui;