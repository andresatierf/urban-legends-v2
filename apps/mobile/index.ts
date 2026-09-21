// Spike #55: Hermes has no Intl.PluralRules, so force the polyfill before anything
// else imports the i18n package. polyfill-force.js skips FormatJS's own detection,
// which is documented as very slow on Android.
import "@formatjs/intl-pluralrules/polyfill-force.js";
import "@formatjs/intl-pluralrules/locale-data/en.js";
import "@formatjs/intl-pluralrules/locale-data/pt.js";

import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
