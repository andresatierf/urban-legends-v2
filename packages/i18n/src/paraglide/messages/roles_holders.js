/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_HoldersInputs */

const en_roles_holders = /** @type {(inputs: Roles_HoldersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`People with a role`)
};

const pt_roles_holders = /** @type {(inputs: Roles_HoldersInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pessoas com uma função`)
};

/**
* | output |
* | --- |
* | "People with a role" |
*
* @param {Roles_HoldersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_holders = /** @type {((inputs?: Roles_HoldersInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_HoldersInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_holders(inputs)
	return en_roles_holders(inputs)
});
export { roles_holders as "roles.holders" }