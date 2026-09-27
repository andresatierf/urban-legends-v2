/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Heading1Inputs */

const en_pushpreferences_heading1 = /** @type {(inputs: Pushpreferences_Heading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Push notifications`)
};

const pt_pushpreferences_heading1 = /** @type {(inputs: Pushpreferences_Heading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Notificações push`)
};

/**
* | output |
* | --- |
* | "Push notifications" |
*
* @param {Pushpreferences_Heading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_heading1 = /** @type {((inputs?: Pushpreferences_Heading1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Heading1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_heading1(inputs)
	return en_pushpreferences_heading1(inputs)
});
export { pushpreferences_heading1 as "pushPreferences.heading" }