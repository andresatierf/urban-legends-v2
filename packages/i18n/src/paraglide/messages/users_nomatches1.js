/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Users_Nomatches1Inputs */

const en_users_nomatches1 = /** @type {(inputs: Users_Nomatches1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one matches that search.`)
};

const pt_users_nomatches1 = /** @type {(inputs: Users_Nomatches1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ninguém corresponde a essa pesquisa.`)
};

/**
* | output |
* | --- |
* | "No one matches that search." |
*
* @param {Users_Nomatches1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const users_nomatches1 = /** @type {((inputs?: Users_Nomatches1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Users_Nomatches1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_users_nomatches1(inputs)
	return en_users_nomatches1(inputs)
});
export { users_nomatches1 as "users.noMatches" }