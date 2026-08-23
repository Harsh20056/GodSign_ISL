# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:


## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Realtime Pairing Contract and Startup Flow
The local Socket.IO URL is set to `http://localhost:5000` for realtime communication.

Start the services in separate terminals:

```powershell
cd backend
npm run dev
```

```powershell
npm run dev
```

The kiosk registers tablet ID `GS-T-402` in the matching Socket.IO room by sending `kiosk_join`. The officer dashboard sends a bilingual phrase with `send_to_tablet`; the backend delivers it only to that room through `receive_phrase`. Set `VITE_SOCKET_URL` to the deployed backend origin when running outside local development, and set the backend `CLIENT_URL` to the frontend origin.
