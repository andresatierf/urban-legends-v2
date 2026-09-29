/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Invitesheading1Inputs */

const en_overview_invitesheading1 = /** @type {(inputs: Overview_Invitesheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your invites`)
};

const pt_overview_invitesheading1 = /** @type {(inputs: Overview_Invitesheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os teus convites`)
};

/**
* | output |
* | --- |
* | "Your invites" |
*
* @param {Overview_Invitesheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_invitesheading1 = /** @type {((inputs?: Overview_Invitesheading1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Invitesheading1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_invitesheading1(inputs)
	return en_overview_invitesheading1(inputs)
});
export { overview_invitesheading1 as "overview.invitesHeading" }