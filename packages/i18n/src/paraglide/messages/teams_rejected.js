/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_RejectedInputs */

const en_teams_rejected = /** @type {(inputs: Teams_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejected`)
};

const pt_teams_rejected = /** @type {(inputs: Teams_RejectedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rejeitado`)
};

/**
* | output |
* | --- |
* | "Rejected" |
*
* @param {Teams_RejectedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_rejected = /** @type {((inputs?: Teams_RejectedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_RejectedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_rejected(inputs)
	return en_teams_rejected(inputs)
});
export { teams_rejected as "teams.rejected" }