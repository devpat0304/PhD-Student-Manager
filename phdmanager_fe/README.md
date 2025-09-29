# Frontend (phdmanager_fe)

This folder contains the Next.js frontend for **PhDStudentManager**.  

You can run it in **two ways**:  
- Docker (Recommended for team consistency)  
- Local Node.js setup (faster reloads, optional)  

---

## Option 1: Docker (Recommended)

### Prerequisites
- Install Docker Desktop

### Steps
1. From the project root, run:  
    docker compose up --build  

2. Open http://localhost:3000 in your browser.  
3. Code changes in `phdmanager_fe/` will auto-reload inside the container.  
4. Stop the container with:  
    CTRL+C  

5. On future runs, you can skip `--build` unless dependencies change:  
    docker compose up  

---

## Option 2: Local Node.js Setup

### Prerequisites
- Install Node.js (v22 recommended): https://nodejs.org/en/download

### Steps
1. Navigate into the frontend folder:  
    cd phdmanager_fe  

2. Install dependencies:  
    npm install  

3. Start the development server:  
    npm run dev  

4. Open http://localhost:3000 in your browser.  

---

## Additional Notes

- **Shadcn UI**: To add new components, run:  
    npx shadcn-ui add *component-name*

  Docs: https://ui.shadcn.com/docs/installation/next  

- **Next.js Documentation**: https://nextjs.org/docs/app/getting-started/installation

- **Tailwind CSS Documentation**: https://tailwindcss.com/docs/installation/using-vite

- **Fonts**: This project uses `next/font` to load [Geist](https://vercel.com/font) for optimized performance.

- **File Extensions**: Use the .jsx extension for files that contain UI-related or React code. For all other files, use the .js extension.
