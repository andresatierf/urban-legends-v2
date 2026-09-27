/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_Emptytitle1Inputs */

const en_roles_emptytitle1 = /** @type {(inputs: Roles_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No roles yet`)
};

const pt_roles_emptytitle1 = /** @type {(inputs: Roles_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem funções`)
};

/**
* | output |
* | --- |
* | "No roles yet" |
*
* @param {Roles_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_emptytitle1 = /** @type {((inputs?: Roles_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_emptytitle1(inputs)
	return en_roles_emptytitle1(inputs)
});
export { roles_emptytitle1 as "roles.emptyTitle" }