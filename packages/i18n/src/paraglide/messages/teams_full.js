/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_FullInputs */

const en_teams_full = /** @type {(inputs: Teams_FullInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Full`)
};

const pt_teams_full = /** @type {(inputs: Teams_FullInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completa`)
};

/**
* | output |
* | --- |
* | "Full" |
*
* @param {Teams_FullInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_full = /** @type {((inputs?: Teams_FullInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_FullInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_full(inputs)
	return en_teams_full(inputs)
});
export { teams_full as "teams.full" }