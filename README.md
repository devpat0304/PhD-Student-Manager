# PhDStudentManager

### Environments
- Production: https://phdmanagerfe.vercel.app/
- Test: coming soon
- Develop: coming soon

### Frontend setup
For instructions on setting up front-end, please reference [`phdmanager_fe/README.md`](./phdmanager_fe/README.md). 
We support two ways of running the frontend:
- Docker (Recommended for team consistency)
- Local Node.js setup (faster reloads, optional)
---
### Git Workflow
- Please make sure to pull latest changes from develop into your working branch **daily**.
- When pulling changes from develop, make sure to install run **npm install/ npm i**.
- All commits should be made to setup/, feature/, or bug/ branches (subject to change)
- Commits will **never** be directly made to develop. 
- Submit a Pull Request (PR) for new commits on your working branch into `develop`.  

  Branch naming convention:  
  - `feature/<name>` → new feature  
  - `bug/<name>` → bug fix  
  - `setup/<name>` → environment or configuration changes
- Do **not** commit directly to develop.
- All commits will be reviewed before merging.
