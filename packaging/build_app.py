"""Builds the app (needs PyInstaller and pywebview, at the versions of packaging/requirements.txt: python -m venv .venv-build,
then .venv-build/Scripts/pip install -r packaging/requirements.txt, then .venv-build/Scripts/python packaging/build_app.py):
  dist/Exilewright/Exilewright.exe     the program (its folder is what the installer installs)
  dist/Exilewright-portable.zip         the same folder with a "portable" file: it keeps its data next to the exe
  dist/Exilewright-setup.exe            the installer (packaging/installer.iss): it needs Inno Setup 6, and ends in an error without it
On macOS (packaging/requirements-mac.txt; .github/workflows/mac.yml builds it there):
  dist/Exilewright.app                  the program
  dist/Exilewright.dmg                  the disk image: the app and a link to Applications to drag it onto"""
import os
import re
import shutil
import subprocess
import sys

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))   # the repository: dist/ and build/ are made there
import PyInstaller.__main__
MAC = sys.platform == 'darwin'
data = ['LICENSE', 'NOTICE.md', 'app', os.path.join('poe2_data', 'available')]
icon = os.path.join('packaging', 'icon.ico')
extra = []
if MAC:
    os.makedirs('build', exist_ok=True)
    # its icon as macOS wants it, made from the Windows one
    if subprocess.run(['sips', '-s', 'format', 'icns', icon, '--out', os.path.join('build', 'Exilewright.icns')]).returncode == 0:
        icon = os.path.join('build', 'Exilewright.icns')
    else:
        icon = None
    # the system's trusted certificates, which Python's own OpenSSL does not read there (serve.py points SSL_CERT_FILE at them)
    with open(os.path.join('build', 'certs.pem'), 'wb') as f:
        f.write(subprocess.run(['security', 'find-certificate', '-a', '-p', '/System/Library/Keychains/SystemRootCertificates.keychain'],
                               check=True, capture_output=True).stdout)
    data.append(os.path.join('build', 'certs.pem'))
    extra = ['--osx-bundle-identifier', 'io.github.mrtinotano.exilewright']
PyInstaller.__main__.run(['serve.py', '--name', 'Exilewright', '--onedir', '--windowed', '--noconfirm', '--clean', *(['--icon', icon] if icon else []), *extra,
                          *[f'--add-data={d}{os.pathsep}{d if os.path.isdir(d) else "."}' for d in data]])
if MAC:
    stage = os.path.join('build', 'dmg')   # what the disk image shows: the app and Applications
    shutil.rmtree(stage, ignore_errors=True)
    os.makedirs(stage)
    shutil.copytree(os.path.join('dist', 'Exilewright.app'), os.path.join(stage, 'Exilewright.app'), symlinks=True)
    os.symlink('/Applications', os.path.join(stage, 'Applications'))
    subprocess.run(['hdiutil', 'create', '-volname', 'Exilewright', '-srcfolder', stage, '-ov', '-format', 'UDZO',
                    os.path.join('dist', 'Exilewright.dmg')], check=True)
    sys.exit()
app = os.path.join('dist', 'Exilewright')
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
