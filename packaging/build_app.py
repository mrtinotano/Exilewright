"""Builds the app (needs python.org's Python 3.14 and pywebview, at the versions of packaging/requirements.txt: python -m venv .venv-build,
then .venv-build/Scripts/pip install -r packaging/requirements.txt, then .venv-build/Scripts/python packaging/build_app.py):
  dist/Exilewright/Exilewright.exe     the program (its folder is what the installer installs): python.org's pythonw.exe, renamed and
                                        signed by the Python Software Foundation. PyInstaller's was taken for a virus by 31 of VirusTotal's
                                        70 engines (0.141), this one by none. A change to it, its icon too, breaks the signature
  dist/Exilewright-portable.zip         the same folder with a "portable" file: it keeps its data next to the exe
  dist/Exilewright-setup.exe            the installer (packaging/installer.iss): it needs Inno Setup 6, and ends in an error without it
On macOS, with PyInstaller (packaging/requirements-mac.txt; .github/workflows/mac.yml builds it there):
  dist/Exilewright.app                  the program
  dist/Exilewright.dmg                  the disk image: the app and a link to Applications to drag it onto
  Signed when EXW_SIGN_ID names a "Developer ID Application" identity in the keychain, and notarized and stapled when
  EXW_NOTARY_KEY (an App Store Connect API key's .p8 file), EXW_NOTARY_KEY_ID and EXW_NOTARY_ISSUER are set too"""
import importlib.metadata
import os
import py_compile
import re
import shutil
import subprocess
import sys
import zipfile

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))   # the repository: dist/ and build/ are made there
MAC = sys.platform == 'darwin'
data = ['LICENSE', 'NOTICE.md', 'app', os.path.join('poe2_data', 'available')]
icon = os.path.join('packaging', 'icon.ico')
if MAC:
    import PyInstaller.__main__
    os.makedirs('build', exist_ok=True)
    # its icon as macOS wants it, made from the Windows one
    subprocess.run(['sips', '-s', 'format', 'icns', icon, '--out', os.path.join('build', 'Exilewright.icns')], check=True)
    icon = os.path.join('build', 'Exilewright.icns')
    # the system's trusted certificates, which Python's own OpenSSL does not read there (serve.py points SSL_CERT_FILE at them)
    with open(os.path.join('build', 'certs.pem'), 'wb') as f:
        f.write(subprocess.run(['security', 'find-certificate', '-a', '-p', '/System/Library/Keychains/SystemRootCertificates.keychain'],
                               check=True, capture_output=True).stdout)
    data.append(os.path.join('build', 'certs.pem'))
    extra = ['--osx-bundle-identifier', 'io.github.mrtinotano.exilewright']
    SIGN = os.environ.get('EXW_SIGN_ID')
    if SIGN:   # each library and the app, with the hardened runtime notarization asks for
        extra += ['--codesign-identity', SIGN, '--osx-entitlements-file', os.path.join('packaging', 'entitlements.plist')]
    PyInstaller.__main__.run(['serve.py', '--name', 'Exilewright', '--onedir', '--windowed', '--noconfirm', '--clean', '--icon', icon, *extra,
                              *[f'--add-data={d}{os.pathsep}{d if os.path.isdir(d) else "."}' for d in data]])
    stage = os.path.join('build', 'dmg')   # what the disk image shows: the app and Applications
    shutil.rmtree(stage, ignore_errors=True)
    os.makedirs(stage)
    shutil.copytree(os.path.join('dist', 'Exilewright.app'), os.path.join(stage, 'Exilewright.app'), symlinks=True)
    os.symlink('/Applications', os.path.join(stage, 'Applications'))
    dmg = os.path.join('dist', 'Exilewright.dmg')
    subprocess.run(['hdiutil', 'create', '-volname', 'Exilewright', '-srcfolder', stage, '-ov', '-format', 'UDZO', dmg], check=True)
    if SIGN:
        subprocess.run(['codesign', '--verify', '--deep', '--strict', os.path.join('dist', 'Exilewright.app')], check=True)
        subprocess.run(['codesign', '-s', SIGN, '--timestamp', dmg], check=True)
        if os.environ.get('EXW_NOTARY_KEY'):   # Apple checks it; the ticket stapled to the image opens it offline too
            subprocess.run(['xcrun', 'notarytool', 'submit', dmg, '--key', os.environ['EXW_NOTARY_KEY'], '--key-id', os.environ['EXW_NOTARY_KEY_ID'],
                            '--issuer', os.environ['EXW_NOTARY_ISSUER'], '--wait'], check=True)
            subprocess.run(['xcrun', 'stapler', 'staple', dmg], check=True)
            subprocess.run(['spctl', '-a', '-vvv', '-t', 'open', '--context', 'context:primary-signature', dmg], check=True)
    sys.exit()
# what is in the environment goes into the app: only the packages of requirements.txt, at their versions
with open(os.path.join('packaging', 'requirements.txt'), encoding='utf-8') as f:
    pinned = {x.strip().lower().replace('_', '-') for x in f if x.strip() and not x.startswith('#')}
have = {f'{x.name}=={x.version}'.lower().replace('_', '-') for x in importlib.metadata.distributions() if x.name != 'pip'}
if have != pinned:
    sys.exit(f'Not the packages of packaging/requirements.txt: {", ".join(sorted(have ^ pinned))}')
app = os.path.join('dist', 'Exilewright')
inside = os.path.join(app, '_internal')   # the installer empties it before each update
py, site = sys.base_prefix, os.path.join(sys.prefix, 'Lib', 'site-packages')
shutil.rmtree(app, ignore_errors=True)
os.makedirs(inside)
exe = shutil.copy2(os.path.join(py, 'pythonw.exe'), os.path.join(app, 'Exilewright.exe'))
signed = subprocess.run(['powershell', '-NoProfile', '-Command', f"$s = Get-AuthenticodeSignature '{exe}'; $s.Status; $s.SignerCertificate.Subject"],
                        check=True, capture_output=True, text=True).stdout
if not signed.startswith('Valid') or 'CN=Python Software Foundation' not in signed:
    sys.exit(f'Not python.org\'s signed Python: {py}')
for f in ('python3.dll', f'python3{sys.version_info[1]}.dll', 'vcruntime140.dll', 'vcruntime140_1.dll'):
    shutil.copy2(os.path.join(py, f), app)
# where it looks for its modules, and nowhere else: not a Python the computer has, nor its PYTHONPATH. "import site": sitecustomize.py
with open(os.path.join(app, 'Exilewright._pth'), 'w', encoding='utf-8') as f:
    f.write('_internal/lib.zip\n_internal/DLLs\n_internal/lib\n_internal\nimport site\n')
with open(os.path.join(app, 'pyvenv.cfg'), 'w', encoding='utf-8') as f:   # nor the user's own packages (AppData/Roaming/Python), whose .pth files would run
    f.write('include-system-site-packages = false\n')
shutil.copytree(os.path.join(py, 'DLLs'), os.path.join(inside, 'DLLs'), ignore=shutil.ignore_patterns('*test*', '*.ico', '*.cat', '*sqlite3*', '_remote_debugging*'))
lib, unused = os.path.join(py, 'Lib'), {'__pycache__', 'site-packages', 'test', 'idlelib', 'turtledemo', 'ensurepip', 'venv', 'sqlite3'}
with zipfile.ZipFile(os.path.join(inside, 'lib.zip'), 'w', zipfile.ZIP_DEFLATED) as z:   # Python's own library, compiled
    for d, dirs, files in os.walk(lib):
        dirs[:] = sorted(x for x in dirs if x not in unused)
        for f in sorted(files):
            if f.endswith('.py'):
                name = os.path.relpath(os.path.join(d, f), lib)
                z.write(py_compile.compile(os.path.join(d, f), os.path.join('build', 'module.pyc'), name, doraise=True), name + 'c')
shutil.copytree(site, os.path.join(inside, 'lib'), ignore=shutil.ignore_patterns('pip', 'pip-*', '__pycache__', '*.pth', '*.jar'))   # requirements.txt's
for f in ('serve.py', icon, os.path.join('packaging', 'sitecustomize.py'), *data):
    to = os.path.join(inside, 'sitecustomize.py' if f.endswith('sitecustomize.py') else f)
    os.makedirs(os.path.dirname(to), exist_ok=True)
    (shutil.copytree if os.path.isdir(f) else shutil.copy2)(f, to)
shutil.copy2(os.path.join(py, 'LICENSE.txt'), os.path.join(inside, 'PYTHON-LICENSE.txt'))
open(os.path.join(app, 'portable'), 'w').close()
shutil.make_archive(os.path.join('dist', 'Exilewright-portable'), 'zip', 'dist', 'Exilewright')
os.remove(os.path.join(app, 'portable'))
iscc = next((p for p in map(os.path.expandvars, (r'%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe', r'%ProgramFiles%\Inno Setup 6\ISCC.exe',
                                                  r'%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe'))
             if os.path.isfile(p)), shutil.which('iscc'))
if iscc:
    version = re.search(r"^VERSION = '([\d.]+)'", open('serve.py', encoding='utf-8').read(), re.M)[1]
    subprocess.run([iscc, '/Q', f'/DAppVersion={version}', os.path.join('packaging', 'installer.iss')], check=True)
else:
    sys.exit('No Inno Setup 6: no installer (the portable zip is there)')   # an error: a release needs it
