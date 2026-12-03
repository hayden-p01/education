Self-hosted Pyodide runtime files that the npm package does not ship: the NumPy wheel for Pyodide 314.0.8 (NumPy 2.4.6), committed so builds need no network.
sha256 a292c1f5d7d8a2208cd5e94fc467604c131cabcd2fc14fed6eefde121e7fabdf, as pinned in `node_modules/pyodide/pyodide-lock.json`; the build fails if they differ.
To update: bump `pyodide` in package.json, download the wheel named for `numpy` in the new `pyodide-lock.json` from the matching Pyodide release, and replace the file here.
