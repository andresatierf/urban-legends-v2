/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_Grantas1Inputs */

const en_roles_grantas1 = /** @type {(inputs: Roles_Grantas1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Role to grant`)
};

const pt_roles_grantas1 = /** @type {(inputs: Roles_Grantas1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Função a atribuir`)
};

/**
* | output |
* | --- |
* | "Role to grant" |
*
* @param {Roles_Grantas1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_grantas1 = /** @type {((inputs?: Roles_Grantas1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Grantas1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_grantas1(inputs)
	return en_roles_grantas1(inputs)
});
export { roles_grantas1 as "roles.grantAs" }