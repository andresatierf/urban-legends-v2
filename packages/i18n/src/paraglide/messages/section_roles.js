/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Section_RolesInputs */

const en_section_roles = /** @type {(inputs: Section_RolesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Roles`)
};

const pt_section_roles = /** @type {(inputs: Section_RolesInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Funções`)
};

/**
* | output |
* | --- |
* | "Roles" |
*
* @param {Section_RolesInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const section_roles = /** @type {((inputs?: Section_RolesInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Section_RolesInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_section_roles(inputs)
	return en_section_roles(inputs)
});
export { section_roles as "section.roles" }