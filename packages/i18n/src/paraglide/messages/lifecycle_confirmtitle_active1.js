/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Confirmtitle_Active1Inputs */

const en_lifecycle_confirmtitle_active1 = /** @type {(inputs: Lifecycle_Confirmtitle_Active1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Start the competition?`)
};

const pt_lifecycle_confirmtitle_active1 = /** @type {(inputs: Lifecycle_Confirmtitle_Active1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Começar a competição?`)
};

/**
* | output |
* | --- |
* | "Start the competition?" |
*
* @param {Lifecycle_Confirmtitle_Active1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirmtitle_active1 = /** @type {((inputs?: Lifecycle_Confirmtitle_Active1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Confirmtitle_Active1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirmtitle_active1(inputs)
	return en_lifecycle_confirmtitle_active1(inputs)
});
export { lifecycle_confirmtitle_active1 as "lifecycle.confirmTitle.active" }