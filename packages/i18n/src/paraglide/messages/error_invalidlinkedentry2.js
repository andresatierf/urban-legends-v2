/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Invalidlinkedentry2Inputs */

const en_error_invalidlinkedentry2 = /** @type {(inputs: Error_Invalidlinkedentry2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Only your team's incomplete, pending or approved entries can be linked.`)
};

const pt_error_invalidlinkedentry2 = /** @type {(inputs: Error_Invalidlinkedentry2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só podes associar registos incompletos, pendentes ou aprovados da tua equipa.`)
};

/**
* | output |
* | --- |
* | "Only your team's incomplete, pending or approved entries can be linked." |
*
* @param {Error_Invalidlinkedentry2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_invalidlinkedentry2 = /** @type {((inputs?: Error_Invalidlinkedentry2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Invalidlinkedentry2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_invalidlinkedentry2(inputs)
	return en_error_invalidlinkedentry2(inputs)
});
export { error_invalidlinkedentry2 as "error.invalidLinkedEntry" }