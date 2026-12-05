YOUR EXACT ERROR, EXPLAINED
============================

  npm warn cleanup Failed to remove some directories
  [Error: EPERM: operation not permitted, rmdir
   ...\node_modules\@babel]

  Error: spawnSync ...\node_modules\@esbuild\win32-x64\esbuild.exe UNKNOWN

WHAT IT MEANS
-------------
1. EPERM = Windows refused permission to delete/write inside node_modules.
   Causes: antivirus real-time scan, OneDrive sync, another program
   (VS Code, terminal, Node) still holding files, or the folder path
   containing spaces/parentheses.

2. spawnSync UNKNOWN = the build tool esbuild.exe could not be started.
   Almost always caused by the "New folder (3)" path, a failed/partial
   download, or antivirus blocking the .exe.

THIS IS NOT A CODE BUG, NOT AN INTERNET PROBLEM, AND NOT SMARTSCREEN.

------------------------------------------------------------
DO THIS, IN ORDER
------------------------------------------------------------

STEP 1 - LOOK AT THE SITE RIGHT NOW (zero install)
   Open PREVIEW.html from the extracted folder. The whole shop works
   in your browser. No Node, no npm, no commands.

STEP 2 - MOVE THE PROJECT TO A SIMPLE PATH
   Bad : C:\Users\ashra\Desktop\New folder (3)\easy-silk-route-bd-website
   Good: C:\projects\easy-silk-route

   Easiest: run FIX-WINDOWS-INSTALL.bat and answer Y to the copy question.
   Or copy the folder manually in File Explorer.

STEP 3 - INSTALL NODE.JS 22 LTS
   Uninstall Node v26 from Settings > Apps.
   Install Node.js 22 LTS from https://nodejs.org (choose LTS).
   Restart the PC.

STEP 4 - CLEAN THE BROKEN FOLDER
   Close VS Code and every black command window first.
   Then delete the node_modules folder in File Explorer.
   (If Windows says it is in use, restart the PC and delete it.)

STEP 5 - INSTALL AGAIN
   In the clean folder double-click FIX-WINDOWS-INSTALL.bat
   or use Command Prompt:

      cd /d C:\projects\easy-silk-route
      npm.cmd install --no-audit --no-fund
      npm.cmd run dev

   Then open http://localhost:5173

------------------------------------------------------------
IF IT STILL SAYS EPERM
------------------------------------------------------------
- Windows Security > Virus & threat protection > Manage settings
  > turn OFF Real-time protection temporarily while installing,
  then turn it back ON.
- Pause OneDrive syncing for the folder (or use C:\projects).
- Make sure no other terminal is running npm.
- Right-click the project folder > Properties > General >
  uncheck "Read-only" > Apply.
- Restart Windows, then try once more.

------------------------------------------------------------
SEND ME THIS IF STILL STUCK
------------------------------------------------------------
After running the fix, open install-log.txt and copy the first
15-20 lines starting with "npm error". That pinpoints it exactly.
