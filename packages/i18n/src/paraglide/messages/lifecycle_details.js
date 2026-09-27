/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_DetailsInputs */

const en_lifecycle_details = /** @type {(inputs: Lifecycle_DetailsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Details`)
};

const pt_lifecycle_details = /** @type {(inputs: Lifecycle_DetailsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Detalhes`)
};

/**
* | output |
* | --- |
* | "Details" |
*
* @param {Lifecycle_DetailsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_details = /** @type {((inputs?: Lifecycle_DetailsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_DetailsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_details(inputs)
	return en_lifecycle_details(inputs)
});
export { lifecycle_details as "lifecycle.details" }