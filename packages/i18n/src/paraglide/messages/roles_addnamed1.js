/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Roles_Addnamed1Inputs */

const en_roles_addnamed1 = /** @type {(inputs: Roles_Addnamed1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Add ${i?.name}`)
};

const pt_roles_addnamed1 = /** @type {(inputs: Roles_Addnamed1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Adicionar ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Add {name}" |
*
* @param {Roles_Addnamed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_addnamed1 = /** @type {((inputs: Roles_Addnamed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Addnamed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_addnamed1(inputs)
	return en_roles_addnamed1(inputs)
});
export { roles_addnamed1 as "roles.addNamed" }