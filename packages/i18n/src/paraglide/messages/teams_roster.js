/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_RosterInputs */

const en_teams_roster = /** @type {(inputs: Teams_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Roster`)
};

const pt_teams_roster = /** @type {(inputs: Teams_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Plantel`)
};

/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Teams_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_roster = /** @type {((inputs?: Teams_RosterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_RosterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_roster(inputs)
	return en_teams_roster(inputs)
});
export { teams_roster as "teams.roster" }