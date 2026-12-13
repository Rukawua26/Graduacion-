// api/index.js
// Punto de entrada unico para Vercel Serverless Functions.
// Reutiliza la misma app Express que en desarrollo y en el servidor Node.
import { createApi } from '../server/app.js';

export default createApi();
