const { withInfoPlist } = require('expo/config-plugins');
const networks = require('./skAdNetworks.json');

const TEST_PUBLISHER = 'ca-app-pub-3940256099942544';

/** iPhone: reklam ağları listesi. Mağaza derlemesi test reklam kimliğiyle çıkamaz. */
module.exports = (config, { admob }) => {
  if (process.env.EAS_BUILD_PROFILE === 'production') {
    const missing = [
      ['app.json admob.androidAppId', admob.androidAppId],
      ['app.json admob.iosAppId', admob.iosAppId],
      ['EXPO_PUBLIC_ADMOB_REWARDED_ANDROID', process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID],
      ['EXPO_PUBLIC_ADMOB_REWARDED_IOS', process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS],
    ].filter(([name, id]) => (process.env.EAS_BUILD_PLATFORM === 'android' ? !/ios/i.test(name) : process.env.EAS_BUILD_PLATFORM === 'ios' ? !/android/i.test(name) : true) && (!id || id.startsWith(TEST_PUBLISHER)));
    if (missing.length) throw new Error(`Mağaza sürümü test reklamıyla çıkamaz. Gerçek kimlik gerekli: ${missing.map((m) => m[0]).join(', ')}`);
  }
  return withInfoPlist(config, (c) => {
    c.modResults.SKAdNetworkItems = networks.map((id) => ({ SKAdNetworkIdentifier: `${id}.skadnetwork` }));
    return c;
  });
};
