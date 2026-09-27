/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_RevokeInputs */

const en_roles_revoke = /** @type {(inputs: Roles_RevokeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revoke`)
};

const pt_roles_revoke = /** @type {(inputs: Roles_RevokeInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revogar`)
};

/**
* | output |
* | --- |
* | "Revoke" |
*
* @param {Roles_RevokeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_revoke = /** @type {((inputs?: Roles_RevokeInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_RevokeInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_revoke(inputs)
	return en_roles_revoke(inputs)
});
export { roles_revoke as "roles.revoke" }