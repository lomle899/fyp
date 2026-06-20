# lapguard_agent.spec
# PyInstaller spec file for LapGuardAgent.exe
# Run: pyinstaller lapguard_agent.spec
# Output: dist/LapGuardAgent/LapGuardAgent.exe

import sys
from PyInstaller.utils.hooks import collect_submodules, collect_data_files

block_cipher = None

# Collect all sklearn submodules (large but needed for health predictor)
sklearn_hidden = collect_submodules('sklearn')
pandas_hidden  = collect_submodules('pandas')

a = Analysis(
    ['app.py'],
    pathex=['.'],
    binaries=[],
    datas=[
        # Include any data files the modules need
        *collect_data_files('sklearn'),
        *collect_data_files('numpy'),
    ],
    hiddenimports=[
        # Windows system libraries
        'wmi',
        'win32api',
        'win32con',
        'win32com',
        'win32com.client',
        'pywintypes',
        'pythoncom',
        # Flask stack
        'flask',
        'flask_cors',
        'werkzeug',
        'werkzeug.serving',
        'werkzeug.middleware.proxy_fix',
        'jinja2',
        'click',
        'itsdangerous',
        # Data / ML
        'numpy',
        'pandas',
        'psutil',
        'requests',
        'openai',
        # Sklearn — collected above but list common ones explicitly
        'sklearn',
        'sklearn.ensemble',
        'sklearn.ensemble._forest',
        'sklearn.ensemble._gb',
        'sklearn.preprocessing',
        'sklearn.linear_model',
        'sklearn.utils',
        'sklearn.utils._cython_blas',
        'sklearn.neighbors',
        'sklearn.tree',
        'sklearn.metrics',
        # Local modules (same directory)
        'hardware_monitor',
        'battery_analyzer',
        'health_predictor',
        'chatbot_service',
        'transcription_service',
        # Encodings
        'encodings',
        'encodings.utf_8',
        'encodings.cp1252',
        # Other
        'email',
        'email.mime',
        'email.mime.text',
        'email.mime.multipart',
        *sklearn_hidden,
        *pandas_hidden,
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        'tkinter',
        'matplotlib',
        'PIL',
        'cv2',
        'torch',
        'transformers',
        'tensorflow',
    ],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='LapGuardAgent',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=True,           # Keep console window so users can see logs
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=None,              # Add your .ico path here if available
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='LapGuardAgent',
)
