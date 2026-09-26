/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Notprovisioned1Inputs */

const en_error_notprovisioned1 = /** @type {(inputs: Error_Notprovisioned1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your account is still being set up. Try again in a moment.`)
};

const pt_error_notprovisioned1 = /** @type {(inputs: Error_Notprovisioned1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A tua conta ainda está a ser configurada. Tenta novamente daqui a pouco.`)
};

/**
* | output |
* | --- |
* | "Your account is still being set up. Try again in a moment." |
*
* @param {Error_Notprovisioned1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_notprovisioned1 = /** @type {((inputs?: Error_Notprovisioned1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Notprovisioned1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_notprovisioned1(inputs)
	return en_error_notprovisioned1(inputs)
});
export { error_notprovisioned1 as "error.notProvisioned" }