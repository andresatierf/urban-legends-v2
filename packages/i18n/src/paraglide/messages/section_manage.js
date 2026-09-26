/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_ManageInputs */

const en_section_manage = /** @type {(inputs: Section_ManageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Manage`)
};

const pt_section_manage = /** @type {(inputs: Section_ManageInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Gestão`)
};

/**
* | output |
* | --- |
* | "Manage" |
*
* @param {Section_ManageInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_manage = /** @type {((inputs?: Section_ManageInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_ManageInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_manage(inputs)
	return en_section_manage(inputs)
});
export { section_manage as "section.manage" }