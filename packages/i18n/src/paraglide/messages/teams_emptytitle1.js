/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Emptytitle1Inputs */

const en_teams_emptytitle1 = /** @type {(inputs: Teams_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No teams yet`)
};

const pt_teams_emptytitle1 = /** @type {(inputs: Teams_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há equipas`)
};

/**
* | output |
* | --- |
* | "No teams yet" |
*
* @param {Teams_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_emptytitle1 = /** @type {((inputs?: Teams_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_emptytitle1(inputs)
	return en_teams_emptytitle1(inputs)
});
export { teams_emptytitle1 as "teams.emptyTitle" }