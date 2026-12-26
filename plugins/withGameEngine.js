const { IOSConfig, withDangerousMod, withMainActivity, withXcodeProject } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/** engine/dist klasörünü uygulamanın içine koyar: Android'de assets/engine, iPhone'da engine. */
const copyEngine = (platform, target) => (config) =>
  withDangerousMod(config, [platform, (c) => {
    const from = path.join(c.modRequest.projectRoot, 'engine/dist');
    const to = path.join(c.modRequest.platformProjectRoot, target);
    if (!fs.existsSync(path.join(from, 'game.js'))) throw new Error('engine/dist yok: npm run engine');
    fs.rmSync(to, { recursive: true, force: true });
    fs.cpSync(from, to, { recursive: true });
    return c;
  }]);

/** Klasörü Xcode projesine olduğu gibi (mavi klasör) ekler. */
const withEngineInXcode = (config) =>
  withXcodeProject(config, (c) => {
    const project = c.modResults;
    const files = project.pbxFileReferenceSection();
    if (Object.values(files).some((f) => f.name === 'engine' || f.path === 'engine')) return c;
    c.modResults = IOSConfig.XcodeUtils.addResourceFileToGroup({ filepath: 'engine', groupName: c.modRequest.projectName, isBuildFile: true, project });
    for (const f of Object.values(files)) if (typeof f === 'object' && /^"?engine"?$/.test(f.path)) Object.assign(f, { lastKnownFileType: 'folder', sourceTree: 'SOURCE_ROOT' }), delete f.fileEncoding, delete f.explicitFileType;
    return c;
  });

/** 90/120 Hz ekranlarda dalgalanma yerine sabit 60 Hz: her kare eşit sürede gelir. */
const CODE = `
  // civata-ligi: sabit 60 Hz
  private fun lock60Hz() {
    @Suppress("DEPRECATION") val display = windowManager.defaultDisplay
    val current = display.mode
    val mode = display.supportedModes.firstOrNull {
      it.physicalWidth == current.physicalWidth && it.physicalHeight == current.physicalHeight && it.refreshRate > 59f && it.refreshRate < 61f
    }
    val params = window.attributes
    if (mode != null) params.preferredDisplayModeId = mode.modeId else params.preferredRefreshRate = 60f
    window.attributes = params
  }
`;
const withLocked60Hz = (config) =>
  withMainActivity(config, (c) => {
    let s = c.modResults.contents;
    if (s.includes('lock60Hz')) return c;
    const call = /super\.onCreate\([^)]*\)/;
    const cls = /class MainActivity\s*:\s*ReactActivity\(\)\s*\{/;
    if (!call.test(s) || !cls.test(s)) throw new Error('MainActivity beklenen biçimde değil');
    s = s.replace(call, (m) => `${m}\n    lock60Hz()`).replace(cls, (m) => m + CODE);
    c.modResults.contents = s;
    return c;
  });

module.exports = (config) => withLocked60Hz(withEngineInXcode(copyEngine('ios', 'engine')(copyEngine('android', 'app/src/main/assets/engine')(config))));
