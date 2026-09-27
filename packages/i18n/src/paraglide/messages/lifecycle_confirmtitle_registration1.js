/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Confirmtitle_Registration1Inputs */

const en_lifecycle_confirmtitle_registration1 = /** @type {(inputs: Lifecycle_Confirmtitle_Registration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open registration?`)
};

const pt_lifecycle_confirmtitle_registration1 = /** @type {(inputs: Lifecycle_Confirmtitle_Registration1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Abrir as inscrições?`)
};

/**
* | output |
* | --- |
* | "Open registration?" |
*
* @param {Lifecycle_Confirmtitle_Registration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_confirmtitle_registration1 = /** @type {((inputs?: Lifecycle_Confirmtitle_Registration1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Confirmtitle_Registration1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_confirmtitle_registration1(inputs)
	return en_lifecycle_confirmtitle_registration1(inputs)
});
export { lifecycle_confirmtitle_registration1 as "lifecycle.confirmTitle.registration" }