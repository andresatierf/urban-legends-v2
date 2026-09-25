// Hermes has no Intl.PluralRules, and Paraglide's registry.plural() calls
// `new Intl.PluralRules` when a plural message renders, so without the polyfill the
// first plural throws; startup does not. polyfill-force.js skips FormatJS's own
// detection, which is documented as very slow on Android. The `.js` extensions are
// required by the package's exports map. Static imports run in source order, so these
// must stay first, before anything imports the i18n package, and must never be lazy.
import "@formatjs/intl-pluralrules/polyfill-force.js";
import "@formatjs/intl-pluralrules/locale-data/en.js";
import "@formatjs/intl-pluralrules/locale-data/pt.js";

import { registerRootComponent } from 'expo';

import './global.css';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
