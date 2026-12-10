/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Pickinviteefirst2Inputs */

const en_teams_pickinviteefirst2 = /** @type {(inputs: Teams_Pickinviteefirst2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pick someone to invite first.`)
};

const pt_teams_pickinviteefirst2 = /** @type {(inputs: Teams_Pickinviteefirst2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolha primeiro quem convidar.`)
};

/**
* | output |
* | --- |
* | "Pick someone to invite first." |
*
* @param {Teams_Pickinviteefirst2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_pickinviteefirst2 = /** @type {((inputs?: Teams_Pickinviteefirst2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Pickinviteefirst2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_pickinviteefirst2(inputs)
	return en_teams_pickinviteefirst2(inputs)
});
export { teams_pickinviteefirst2 as "teams.pickInviteeFirst" }