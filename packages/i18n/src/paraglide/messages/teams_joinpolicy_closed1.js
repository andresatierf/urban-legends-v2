/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Joinpolicy_Closed1Inputs */

const en_teams_joinpolicy_closed1 = /** @type {(inputs: Teams_Joinpolicy_Closed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Invite only`)
};

const pt_teams_joinpolicy_closed1 = /** @type {(inputs: Teams_Joinpolicy_Closed1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Só por convite`)
};

/**
* | output |
* | --- |
* | "Invite only" |
*
* @param {Teams_Joinpolicy_Closed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinpolicy_closed1 = /** @type {((inputs?: Teams_Joinpolicy_Closed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinpolicy_Closed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinpolicy_closed1(inputs)
	return en_teams_joinpolicy_closed1(inputs)
});
export { teams_joinpolicy_closed1 as "teams.joinPolicy.closed" }