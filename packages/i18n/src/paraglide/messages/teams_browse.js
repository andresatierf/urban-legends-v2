/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_BrowseInputs */

const en_teams_browse = /** @type {(inputs: Teams_BrowseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Browse Teams`)
};

const pt_teams_browse = /** @type {(inputs: Teams_BrowseInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ver Equipas`)
};

/**
* | output |
* | --- |
* | "Browse Teams" |
*
* @param {Teams_BrowseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_browse = /** @type {((inputs?: Teams_BrowseInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_BrowseInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_browse(inputs)
	return en_teams_browse(inputs)
});
export { teams_browse as "teams.browse" }