/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Joinpolicy_Open1Inputs */

const en_teams_joinpolicy_open1 = /** @type {(inputs: Teams_Joinpolicy_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Open`)
};

const pt_teams_joinpolicy_open1 = /** @type {(inputs: Teams_Joinpolicy_Open1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Aberta`)
};

/**
* | output |
* | --- |
* | "Open" |
*
* @param {Teams_Joinpolicy_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinpolicy_open1 = /** @type {((inputs?: Teams_Joinpolicy_Open1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinpolicy_Open1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinpolicy_open1(inputs)
	return en_teams_joinpolicy_open1(inputs)
});
export { teams_joinpolicy_open1 as "teams.joinPolicy.open" }