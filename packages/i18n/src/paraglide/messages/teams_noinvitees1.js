/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Noinvitees1Inputs */

const en_teams_noinvitees1 = /** @type {(inputs: Teams_Noinvitees1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one to invite matches that.`)
};

const pt_teams_noinvitees1 = /** @type {(inputs: Teams_Noinvitees1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ninguém para convidar corresponde a isso.`)
};

/**
* | output |
* | --- |
* | "No one to invite matches that." |
*
* @param {Teams_Noinvitees1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_noinvitees1 = /** @type {((inputs?: Teams_Noinvitees1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Noinvitees1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_noinvitees1(inputs)
	return en_teams_noinvitees1(inputs)
});
export { teams_noinvitees1 as "teams.noInvitees" }