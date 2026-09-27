/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_Addperson1Inputs */

const en_roles_addperson1 = /** @type {(inputs: Roles_Addperson1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Add person`)
};

const pt_roles_addperson1 = /** @type {(inputs: Roles_Addperson1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Adicionar pessoa`)
};

/**
* | output |
* | --- |
* | "Add person" |
*
* @param {Roles_Addperson1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_addperson1 = /** @type {((inputs?: Roles_Addperson1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Addperson1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_addperson1(inputs)
	return en_roles_addperson1(inputs)
});
export { roles_addperson1 as "roles.addPerson" }