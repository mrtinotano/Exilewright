"""Starts the app on Windows. Exilewright.exe there is python.org's own pythonw.exe (build_app.py), which a double click opens with
no script to run; Python imports this file by itself, as it starts, before it looks for one"""
import os
import runpy
import sys

sys.frozen, sys._MEIPASS = True, os.path.dirname(os.path.abspath(__file__))   # as PyInstaller sets them on macOS: serve.py reads them
sys.argv = sys.orig_argv[:]
for m in ('site', __name__):   # Python takes both for still loading while the app runs: a thread that imported one would wait for ever
    sys.modules[m].__spec__._initializing = False
try:
    runpy.run_path(os.path.join(sys._MEIPASS, 'serve.py'), run_name='__main__')
except SystemExit as e:
    os._exit(e.code if isinstance(e.code, int) else e.code is not None)
except BaseException:
    import ctypes
    import traceback
    ctypes.windll.user32.MessageBoxW(None, traceback.format_exc(), 'Exilewright', 0x10)
    os._exit(1)
os._exit(0)
