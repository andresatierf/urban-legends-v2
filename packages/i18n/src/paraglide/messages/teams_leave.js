/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_LeaveInputs */

const en_teams_leave = /** @type {(inputs: Teams_LeaveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Leave team`)
};

const pt_teams_leave = /** @type {(inputs: Teams_LeaveInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sair da equipa`)
};

/**
* | output |
* | --- |
* | "Leave team" |
*
* @param {Teams_LeaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_leave = /** @type {((inputs?: Teams_LeaveInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_LeaveInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_leave(inputs)
	return en_teams_leave(inputs)
});
export { teams_leave as "teams.leave" }