/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Systemdenied2Inputs */

const en_pushpreferences_systemdenied2 = /** @type {(inputs: Pushpreferences_Systemdenied2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Push notifications are off in your phone's system settings.`)
};

const pt_pushpreferences_systemdenied2 = /** @type {(inputs: Pushpreferences_Systemdenied2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As notificações push estão desativadas nas definições do sistema do telemóvel.`)
};

/**
* | output |
* | --- |
* | "Push notifications are off in your phone's system settings." |
*
* @param {Pushpreferences_Systemdenied2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_systemdenied2 = /** @type {((inputs?: Pushpreferences_Systemdenied2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Systemdenied2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_systemdenied2(inputs)
	return en_pushpreferences_systemdenied2(inputs)
});
export { pushpreferences_systemdenied2 as "pushPreferences.systemDenied" }