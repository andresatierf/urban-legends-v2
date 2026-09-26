/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Role_ReviewerInputs */

const en_role_reviewer = /** @type {(inputs: Role_ReviewerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Reviewer`)
};

const pt_role_reviewer = /** @type {(inputs: Role_ReviewerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Revisor`)
};

/**
* | output |
* | --- |
* | "Reviewer" |
*
* @param {Role_ReviewerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const role_reviewer = /** @type {((inputs?: Role_ReviewerInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Role_ReviewerInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_role_reviewer(inputs)
	return en_role_reviewer(inputs)
});
export { role_reviewer as "role.reviewer" }