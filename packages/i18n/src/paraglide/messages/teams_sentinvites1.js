/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Sentinvites1Inputs */

const en_teams_sentinvites1 = /** @type {(inputs: Teams_Sentinvites1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sent invites`)
};

const pt_teams_sentinvites1 = /** @type {(inputs: Teams_Sentinvites1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Convites enviados`)
};

/**
* | output |
* | --- |
* | "Sent invites" |
*
* @param {Teams_Sentinvites1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_sentinvites1 = /** @type {((inputs?: Teams_Sentinvites1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Sentinvites1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_sentinvites1(inputs)
	return en_teams_sentinvites1(inputs)
});
export { teams_sentinvites1 as "teams.sentInvites" }