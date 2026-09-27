/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Users_SearchInputs */

const en_users_search = /** @type {(inputs: Users_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Search by name or email`)
};

const pt_users_search = /** @type {(inputs: Users_SearchInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pesquisar por nome ou email`)
};

/**
* | output |
* | --- |
* | "Search by name or email" |
*
* @param {Users_SearchInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const users_search = /** @type {((inputs?: Users_SearchInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Users_SearchInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_users_search(inputs)
	return en_users_search(inputs)
});
export { users_search as "users.search" }