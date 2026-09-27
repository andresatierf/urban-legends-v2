/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Roles1Inputs */

const en_pushpreferences_roles1 = /** @type {(inputs: Pushpreferences_Roles1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Roles`)
};

const pt_pushpreferences_roles1 = /** @type {(inputs: Pushpreferences_Roles1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Funções`)
};

/**
* | output |
* | --- |
* | "Roles" |
*
* @param {Pushpreferences_Roles1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_roles1 = /** @type {((inputs?: Pushpreferences_Roles1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Roles1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_roles1(inputs)
	return en_pushpreferences_roles1(inputs)
});
export { pushpreferences_roles1 as "pushPreferences.roles" }