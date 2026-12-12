/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Roles_Revokefrom1Inputs */

const en_roles_revokefrom1 = /** @type {(inputs: Roles_Revokefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Revoke role from ${i?.name}`)
};

const pt_roles_revokefrom1 = /** @type {(inputs: Roles_Revokefrom1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Revogar a função de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Revoke role from {name}" |
*
* @param {Roles_Revokefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_revokefrom1 = /** @type {((inputs: Roles_Revokefrom1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_Revokefrom1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_revokefrom1(inputs)
	return en_roles_revokefrom1(inputs)
});
export { roles_revokefrom1 as "roles.revokeFrom" }