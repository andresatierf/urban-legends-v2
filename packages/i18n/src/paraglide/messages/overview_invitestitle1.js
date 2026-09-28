/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Invitestitle1Inputs */

const en_overview_invitestitle1 = /** @type {(inputs: Overview_Invitestitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Invitations`)
};

const pt_overview_invitestitle1 = /** @type {(inputs: Overview_Invitestitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Convites`)
};

/**
* | output |
* | --- |
* | "Invitations" |
*
* @param {Overview_Invitestitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_invitestitle1 = /** @type {((inputs?: Overview_Invitestitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Invitestitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_invitestitle1(inputs)
	return en_overview_invitestitle1(inputs)
});
export { overview_invitestitle1 as "overview.invitesTitle" }