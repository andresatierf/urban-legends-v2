/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Teamawards1Inputs */

const en_teams_teamawards1 = /** @type {(inputs: Teams_Teamawards1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Team awards`)
};

const pt_teams_teamawards1 = /** @type {(inputs: Teams_Teamawards1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Prémios da equipa`)
};

/**
* | output |
* | --- |
* | "Team awards" |
*
* @param {Teams_Teamawards1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_teamawards1 = /** @type {((inputs?: Teams_Teamawards1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Teamawards1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_teamawards1(inputs)
	return en_teams_teamawards1(inputs)
});
export { teams_teamawards1 as "teams.teamAwards" }