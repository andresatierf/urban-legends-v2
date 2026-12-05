/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Capreached1Inputs */

const en_error_capreached1 = /** @type {(inputs: Error_Capreached1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That would go over one of this competition's limits on entries.`)
};

const pt_error_capreached1 = /** @type {(inputs: Error_Capreached1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Isso ultrapassaria um dos limites de registos desta competição.`)
};

/**
* | output |
* | --- |
* | "That would go over one of this competition's limits on entries." |
*
* @param {Error_Capreached1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_capreached1 = /** @type {((inputs?: Error_Capreached1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Capreached1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_capreached1(inputs)
	return en_error_capreached1(inputs)
});
export { error_capreached1 as "error.capReached" }