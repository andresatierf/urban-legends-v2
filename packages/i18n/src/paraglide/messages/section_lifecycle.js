/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_LifecycleInputs */

const en_section_lifecycle = /** @type {(inputs: Section_LifecycleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Lifecycle`)
};

const pt_section_lifecycle = /** @type {(inputs: Section_LifecycleInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ciclo de vida`)
};

/**
* | output |
* | --- |
* | "Lifecycle" |
*
* @param {Section_LifecycleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_lifecycle = /** @type {((inputs?: Section_LifecycleInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_LifecycleInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_lifecycle(inputs)
	return en_section_lifecycle(inputs)
});
export { section_lifecycle as "section.lifecycle" }