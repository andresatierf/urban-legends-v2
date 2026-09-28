/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_InvitedInputs */

const en_teams_invited = /** @type {(inputs: Teams_InvitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Invited`)
};

const pt_teams_invited = /** @type {(inputs: Teams_InvitedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Convidado`)
};

/**
* | output |
* | --- |
* | "Invited" |
*
* @param {Teams_InvitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_invited = /** @type {((inputs?: Teams_InvitedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_InvitedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_invited(inputs)
	return en_teams_invited(inputs)
});
export { teams_invited as "teams.invited" }