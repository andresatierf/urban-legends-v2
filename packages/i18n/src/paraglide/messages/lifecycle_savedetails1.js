/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Savedetails1Inputs */

const en_lifecycle_savedetails1 = /** @type {(inputs: Lifecycle_Savedetails1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Save details`)
};

const pt_lifecycle_savedetails1 = /** @type {(inputs: Lifecycle_Savedetails1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Guardar detalhes`)
};

/**
* | output |
* | --- |
* | "Save details" |
*
* @param {Lifecycle_Savedetails1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_savedetails1 = /** @type {((inputs?: Lifecycle_Savedetails1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Savedetails1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_savedetails1(inputs)
	return en_lifecycle_savedetails1(inputs)
});
export { lifecycle_savedetails1 as "lifecycle.saveDetails" }