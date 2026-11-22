# Run and deploy the three panels

Install dependencies once with `npm ci` at the repository root. In separate terminals, change into `client`, `vendor`, or `super-admin` and run `npm run dev`. Their default ports are 5173, 5174, and 5175 respectively. Each server loads the root .env.local and serves the shared /api handlers. Any panel can run on its own.

Run `npm run build` inside a panel to produce that folder’s dist directory. Each build uses its own HTML and React entry point.

For three Vercel projects, use the same repository root for all three so each includes the root api directory and shared dependencies. Set the install command to `npm ci`, the build command to `npm --prefix <folder> run build`, and the output directory to `<folder>/dist`. Replace <folder> with the panel folder for each project.

Set VITE_CLIENT_URL, VITE_VENDOR_URL, and VITE_ADMIN_URL to the three public HTTPS origins before building. Configure the same MongoDB database and Cloudinary account on the server side of each project. Each panel calls /api on its own origin. The shared database connects accounts, business approvals and reservations across panels. Session cookies belong to the host, so separate production hostnames require separate sign-ins.
