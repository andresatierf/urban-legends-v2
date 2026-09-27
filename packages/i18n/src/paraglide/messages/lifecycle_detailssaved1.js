/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Detailssaved1Inputs */

const en_lifecycle_detailssaved1 = /** @type {(inputs: Lifecycle_Detailssaved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Details saved.`)
};

const pt_lifecycle_detailssaved1 = /** @type {(inputs: Lifecycle_Detailssaved1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Detalhes guardados.`)
};

/**
* | output |
* | --- |
* | "Details saved." |
*
* @param {Lifecycle_Detailssaved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_detailssaved1 = /** @type {((inputs?: Lifecycle_Detailssaved1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Detailssaved1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_detailssaved1(inputs)
	return en_lifecycle_detailssaved1(inputs)
});
export { lifecycle_detailssaved1 as "lifecycle.detailsSaved" }