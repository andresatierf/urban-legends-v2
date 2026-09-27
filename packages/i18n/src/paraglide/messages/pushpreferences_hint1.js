/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Pushpreferences_Hint1Inputs */

const en_pushpreferences_hint1 = /** @type {(inputs: Pushpreferences_Hint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sent to the mobile app. Your inbox keeps everything.`)
};

const pt_pushpreferences_hint1 = /** @type {(inputs: Pushpreferences_Hint1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviadas para a aplicação móvel. A caixa de entrada guarda tudo.`)
};

/**
* | output |
* | --- |
* | "Sent to the mobile app. Your inbox keeps everything." |
*
* @param {Pushpreferences_Hint1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const pushpreferences_hint1 = /** @type {((inputs?: Pushpreferences_Hint1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushpreferences_Hint1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushpreferences_hint1(inputs)
	return en_pushpreferences_hint1(inputs)
});
export { pushpreferences_hint1 as "pushPreferences.hint" }