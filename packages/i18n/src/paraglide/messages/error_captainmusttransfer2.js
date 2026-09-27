/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Captainmusttransfer2Inputs */

const en_error_captainmusttransfer2 = /** @type {(inputs: Error_Captainmusttransfer2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Hand the captaincy to another member first.`)
};

const pt_error_captainmusttransfer2 = /** @type {(inputs: Error_Captainmusttransfer2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Passa primeiro a capitania a outro membro.`)
};

/**
* | output |
* | --- |
* | "Hand the captaincy to another member first." |
*
* @param {Error_Captainmusttransfer2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_captainmusttransfer2 = /** @type {((inputs?: Error_Captainmusttransfer2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Captainmusttransfer2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_captainmusttransfer2(inputs)
	return en_error_captainmusttransfer2(inputs)
});
export { error_captainmusttransfer2 as "error.captainMustTransfer" }