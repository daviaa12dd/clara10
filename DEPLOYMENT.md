# Deployment Configuration

This document outlines the deployment configuration for the full-stack dashboard application.

## Architecture Overview

The application is configured to work in both development and production modes:

- **Development**: Frontend (Vite) runs on port 5000, Backend (Express) on port 3001 with proxy
- **Production**: Single Express server serves both frontend and backend on port 5000

## Key Configuration Files

### 1. `vite.config.ts`
- Configures proxy for all backend routes (`/api`, `/auth`, `/credentials`, `/health`)
- Ensures proper development server configuration with allowed hosts
- Handles HMR and development-specific settings

### 2. `server/index.ts`
- Serves static files in production mode
- Implements SPA routing fallback for React Router
- Configures CORS for both development and production environments
- Sets up proper caching headers for static assets

### 3. `package.json`
- `npm run dev`: Development mode (concurrently runs frontend and backend)
- `npm start`: Production mode (builds frontend and serves via Express)
- `npm run build`: Builds frontend for production

## Production Deployment

### Environment Variables

Required for production:
- `NODE_ENV=production`
- `JWT_SECRET`: Secure JWT secret (required in production)
- `FRONTEND_URL`: Optional frontend URL for CORS
- `PORT`: Server port (defaults to 5000)

### Build Process

```bash
npm run build    # Build frontend
npm start        # Start production server
```

### Security Features

1. **CORS Configuration**:
   - Development: Allows localhost origins
   - Production: Configurable origins with Replit support

2. **JWT Security**:
   - Requires proper JWT secret in production
   - Development fallback for testing

3. **Static File Serving**:
   - Proper caching headers
   - No-cache for HTML files to ensure updates

### Route Handling

- API routes (`/api/*`, `/auth/*`, `/credentials/*`): Served by Express
- Frontend routes: SPA fallback serves `index.html`
- Health check: `/health` endpoint for monitoring

## Testing

Run the deployment test script:
```bash
node deployment-test.js
```

## Demo Credentials

For testing the application:

1. **Admin User**:
   - Email: `admin@empresaa.com`
   - Password: `123456`
   - Role: Admin
   - Company: Empresa A (Enterprise plan)

2. **Viewer User**:
   - Email: `gestor@empresab.com`  
   - Password: `senha123`
   - Role: Viewer
   - Company: Empresa B (Pro plan)

3. **Demo User**:
   - Email: `executivo@empresa.com`
   - Password: `123456`
   - Role: Admin
   - Company: Empresa Demo (Starter plan)

## Troubleshooting

### Common Issues

1. **Routes not working**: Ensure all backend routes are properly proxied in `vite.config.ts`
2. **CORS errors**: Check origin configuration in `server/index.ts`
3. **JWT errors**: Verify JWT_SECRET is set in production
4. **Static files not served**: Check build process and file paths

### Development vs Production

- Development uses proxy configuration
- Production serves built files directly
- CORS settings differ between environments
- JWT secret handling is stricter in production