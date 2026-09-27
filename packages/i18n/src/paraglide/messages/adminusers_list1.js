/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Adminusers_List1Inputs */

const en_adminusers_list1 = /** @type {(inputs: Adminusers_List1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Users`)
};

const pt_adminusers_list1 = /** @type {(inputs: Adminusers_List1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Utilizadores`)
};

/**
* | output |
* | --- |
* | "Users" |
*
* @param {Adminusers_List1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const adminusers_list1 = /** @type {((inputs?: Adminusers_List1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adminusers_List1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_adminusers_list1(inputs)
	return en_adminusers_list1(inputs)
});
export { adminusers_list1 as "adminUsers.list" }