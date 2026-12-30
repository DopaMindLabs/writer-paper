import { execFileSync } from 'node:child_process';
import { existsSync, copyFileSync, readFileSync, readdirSync, writeFileSync, cpSync } from 'node:fs';
import { argv, execPath } from 'node:process';
import { fileURLToPath } from 'node:url';

const androidIcons = fileURLToPath(import.meta.resolve('@dopamindlabs/writer-ui/icons/android'));
const iosIcon = fileURLToPath(import.meta.resolve('@dopamindlabs/writer-ui/icons/ios/pencil-1024.png'));
const splashIcon = fileURLToPath(import.meta.resolve('@dopamindlabs/writer-ui/icons/desktop/pencil.png'));

const platform = argv[2];
if (platform !== 'android' && platform !== 'ios') throw new Error('Expected android or ios');
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const run = (action) => execFileSync(execPath, ['node_modules/@capacitor/cli/bin/capacitor', action, platform], {
  stdio: 'inherit',
});
run(existsSync(platform) ? 'sync' : 'add');

function update(path, pattern, replacement) {
  const text = readFileSync(path, 'utf8');
  if (!text.match(pattern)) throw new Error('Unexpected native template in ' + path);
  writeFileSync(path, text.replace(pattern, replacement));
}

if (platform === 'android') {
  const res = 'android/app/src/main/res';
  cpSync(androidIcons, res, {recursive: true});
  for (const name of readdirSync(res)) {
    const splash = res + '/' + name + '/splash.png';
    if (existsSync(splash)) copyFileSync(splashIcon, splash);
  }
  update('android/app/build.gradle', /versionName "[^"]+"/, 'versionName "' + version + '"');
} else {
  const assets = 'ios/App/App/Assets.xcassets';
  copyFileSync(iosIcon, assets + '/AppIcon.appiconset/AppIcon-512@2x.png');
  for (const name of readdirSync(assets + '/Splash.imageset')) {
    if (name.endsWith('.png')) copyFileSync(splashIcon, assets + '/Splash.imageset/' + name);
  }
  update('ios/App/App.xcodeproj/project.pbxproj', /MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + version + ';');
}
