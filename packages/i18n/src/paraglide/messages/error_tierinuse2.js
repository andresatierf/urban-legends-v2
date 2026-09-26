/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Error_Tierinuse2Inputs */

const en_error_tierinuse2 = /** @type {(inputs: Error_Tierinuse2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`That tier is already used by entries, so it can't be removed.`)
};

const pt_error_tierinuse2 = /** @type {(inputs: Error_Tierinuse2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Esse escalão já está a ser usado, por isso não pode ser removido.`)
};

/**
* | output |
* | --- |
* | "That tier is already used by entries, so it can't be removed." |
*
* @param {Error_Tierinuse2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const error_tierinuse2 = /** @type {((inputs?: Error_Tierinuse2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Error_Tierinuse2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_error_tierinuse2(inputs)
	return en_error_tierinuse2(inputs)
});
export { error_tierinuse2 as "error.tierInUse" }